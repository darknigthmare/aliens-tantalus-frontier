// V219 — The front of the March of Ophir: who holds each world, whose ships close which road, and why.
// One bounded, deterministic step a day. The marine weighs on it with missions, cargo and orders; nothing here ever closes a chapter of the campaign.
import {WORLDS,ROUTES,composeMission} from './catalog.mjs';
import {WORLD_OWNER,EMBARGO} from './service.mjs';
import {rng} from './site.mjs';
const f=Object.freeze,clamp=(v,a=0,b=100)=>Math.max(a,Math.min(b,v)),num=(v,d,a,b)=>Number.isFinite(v)?clamp(v,a,b):d;
export const POWERS=f(['uscm','weyland_yutani','seegson','upp','colonists']);
// Every power keeps one seat that cannot fall: the war goes on, and nobody is ever wiped off the table.
export const SEATS=f({uscm:'OR-11',weyland_yutani:'OR-36',seegson:'OR-38',upp:'OR-31',colonists:'OR-41'});
export const CONTESTED=f(Object.keys(WORLDS).filter(w=>!Object.values(SEATS).includes(w)));
export const FRONT_AFTER=3,GARRISON_TOP=5,MAX_WARS=2,NEWS_KEPT=60,ORDER_PIECES=f(['garrison','convoy','wing','flag']);
export const ORDER_COST=f({garrison:f({req:60}),convoy:f({req:40}),wing:f({req:25}),flag:f({credits:120})});
export const SQUADRONS=f({
 garde:f({by:'uscm',fr:'Escadre de garde',en:'Guard squadron',top:100}),
 ardoise:f({by:'weyland_yutani',fr:'Groupe Ardoise',en:'Slate group',top:95}),
 cobalt:f({by:'weyland_yutani',fr:'Groupe Cobalt',en:'Cobalt group',top:75}),
 cuivre:f({by:'seegson',fr:'Groupe Cuivre',en:'Copper group',top:85}),
 aurore:f({by:'upp',fr:'Flottille Aurore',en:'Aurora flotilla',top:95}),
 givre:f({by:'upp',fr:'Flottille Givre',en:'Frost flotilla',top:75}),
 convois:f({by:'colonists',fr:'Milice des convois',en:'Convoy militia',top:65})
});
export const pairOf=(a,b)=>[a,b].sort().join('|');
const T0=f(Object.fromEntries([['weyland_yutani','upp',60],['weyland_yutani','seegson',50],['weyland_yutani','colonists',50],['uscm','upp',46],['seegson','upp',38],['seegson','colonists',36],['upp','colonists',30],['uscm','weyland_yutani',26],['uscm','seegson',18],['uscm','colonists',8]].map(([a,b,n])=>[pairOf(a,b),n])));
export const PAIRS=f(Object.keys(T0));
const INCIDENTS=f(['search','beacon','shots','levy','deserters']);
const near=f(Object.fromEntries(Object.keys(WORLDS).map(w=>[w,f(ROUTES.filter(r=>r.includes(w)).map(r=>r[0]===w?r[1]:r[0]))])));
const span=(a,b)=>Math.hypot(WORLDS[a].x-WORLDS[b].x,WORLDS[a].y-WORLDS[b].y);
const SPEED=.85,CONVOY_SPEED=1.3,ASSAULT_AFTER=4,ASSAULT_EVERY=4,WEARY=80,TRUCE_DAYS=35,PACT_DAYS=40,SCARCE=f({food:.55,medical:.6,water:.4,parts:.25});
// The shortest road between two worlds, in days of sail.
export function road(from,to){
 const best={[from]:0},prev={},open=new Set([from]);while(open.size){const a=[...open].sort((x,y)=>best[x]-best[y])[0];open.delete(a);if(a===to)break;for(const b of near[a]){const d=best[a]+span(a,b);if(!(b in best)||d<best[b]-1e-9){best[b]=d;prev[b]=a;open.add(b);}}}
 const way=[];for(let w=to;w!==from;w=prev[w])way.unshift(w);return {way,length:best[to]};
}
const FOE=f({uscm:'merc',weyland_yutani:'merc',seegson:'joe',upp:'pirate',colonists:'pirate'}),VOID=f(['OR-14','OR-27','OR-31']);
export const FRONT_KINDS=f(['run','hold','relieve','evac','retake']);
const o=(type,id,fr,en,x={})=>({type,id,stage:id,fr,en,...x});
// An order born of the front. Everything it needs is in its name, so a saved one is always found again.
export function frontMission(type,worldId,by,holder,since){
 if(!FRONT_KINDS.includes(type)||!CONTESTED.includes(worldId)||!POWERS.includes(by)||!POWERS.includes(holder)||by===holder||!Number.isSafeInteger(since))throw Error('Unknown front order');
 const k=FOE[by],v=VOID.includes(worldId),w=WORLDS[worldId],p=w.fr.split(',')[0],q=w.en.split(',')[0],ground=v?'station':'surface',town=v?'station':'colony';
 const [objectives,row,reward]={
  run:()=>[[o('use','fr_seal','Rouvrir la soute du cargo','Reopen the freighter\'s hold'),o('hold','fr_deck','Tenir le pont pendant le passage','Hold the deck through the passage',{seconds:40,enemy:k,wave:2}),o('use','fr_drop','Larguer les conteneurs','Release the containers')],['Forcer le blocus','Run the blockade','Un cargo plein, une seule fenêtre, et des gens qui veulent monter à bord avant l\'arrivée.','A full freighter, a single window, and people who mean to board before it gets there.','ship',{[k]:3},{}],130],
  hold:()=>[[o('hold','fr_wall','Tenir la première ligne','Hold the first line',{seconds:45,enemy:k,wave:3}),o('weld','fr_breach','Refermer la brèche','Close the breach'),o('clear','fr_inside','Chasser ceux qui sont entrés','Drive out those who got in',{enemy:k,count:4})],['Tenir','Hold','La garnison compte ses chargeurs. Elle a demandé combien vous étiez, puis elle a dit que ça irait.','The garrison is counting its magazines. It asked how many you were, then said that would do.',town,{[k]:3},{}],150],
  relieve:()=>[v?[o('use','fr_lock','Reprendre le contrôle des sas','Take back the airlocks'),o('clear','fr_ring','Nettoyer l\'anneau d\'accostage','Clear the docking ring',{enemy:k,count:5}),o('hold','fr_guns','Tenir la batterie jusqu\'à leur départ','Hold the battery until they leave',{seconds:45,enemy:k,wave:3})]:[o('seize','fr_guns','Prendre la batterie','Take the battery',{enemy:k,count:3}),o('seize','fr_camp','Prendre leur camp','Take their camp',{enemy:k,count:4}),o('clear','fr_rear','Rompre l\'arrière-garde','Break the rearguard',{enemy:k,count:3})],['Lever le siège','Lift the siege','Leurs canons ferment l\'orbite depuis le sol. Sans eux, l\'escadre d\'en face n\'a plus rien à garder.','Their guns close the orbit from the ground. Without them the ships above have nothing left to guard.',ground,{[k]:4},v?{}:{vehicle:true}],190],
  evac:()=>[[o('use','fr_call','Donner le signal du départ','Give the signal to leave'),o('escort','fr_line','Conduire les familles à la navette','Take the families to the dropship'),o('hold','fr_last','Couvrir le dernier départ','Cover the last departure',{seconds:30,enemy:k,wave:2})],['Évacuer','Evacuate','La ligne va céder. Ceux qui veulent partir ont une valise chacun et attendent devant la porte.','The line is about to give. Those who want to leave have one bag each and are waiting at the door.',town,{[k]:3},{civilians:5}],160],
  retake:()=>[v?[o('clear','fr_dock','Reprendre les quais','Take back the docks',{enemy:k,count:4}),o('use','fr_net','Rendre la station à son réseau','Return the station to its network'),o('hold','fr_stay','Tenir contre la contre-attaque','Hold against the counter-attack',{seconds:45,enemy:k,wave:3})]:[o('seize','fr_gate','Prendre le portail','Take the gate',{enemy:k,count:3}),o('seize','fr_mast','Prendre le mât radio','Take the radio mast',{enemy:k,count:4}),o('seize','fr_hall','Prendre la maison commune','Take the common house',{enemy:k,count:4}),o('hold','fr_stay','Tenir contre la contre-attaque','Hold against the counter-attack',{seconds:45,enemy:k,wave:3})],['Reprendre','Retake','Un autre drapeau est au mât depuis des jours. Les rideaux bougent quand on parle de vous.','Another flag has been on the mast for days. Curtains move when your name comes up.',ground,{[k]:4},v?{}:{vehicle:true}],240]
 }[type]();
 row[0]+=' — '+p;row[1]+=' — '+q;
 return composeMission(`front:${type}:${worldId}:${by}:${holder}:${since}`,'front',worldId,objectives,row,{after:FRONT_AFTER,reward,currency:'uscm_req',faction:holder,against:by,front:f({type,by,holder,since})});
}
export const frontOrder=id=>{const [k,type,w,by,holder,since]=String(id).split(':');if(k!=='front')return null;try{return frontMission(type,w,by,holder,Number(since));}catch{return null;}};

export function createFront(saved=null,{seed=2179}={}){
 if(saved!==null&&saved!==undefined&&(saved.version!==1||!saved.worlds))throw Error('Invalid front checkpoint');
 const s=saved?structuredClone(saved):{},own=(v,d)=>POWERS.includes(v)?v:d;
 const worlds=Object.fromEntries(Object.keys(WORLDS).map(id=>{const q=s.worlds?.[id]??{},home=WORLD_OWNER[id],free=CONTESTED.includes(id);
  return [id,{owner:free?own(q.owner,home):home,mandate:free?own(q.mandate,home):home,garrison:Math.round(num(q.garrison,free?2+(id==='OR-22'?1:0):4,0,GARRISON_TOP)),supply:num(q.supply,80,0,100),dry:num(q.dry,0,0,999),rest:num(q.rest,0,0,1e9),lost:num(q.lost,0,0,1e9),inf:Object.fromEntries(POWERS.map(p=>[p,num(q.inf?.[p],p===home?60:12,0,100)])),closed:null,why:num(q.why,0,0,1e9)}];}));
 for(const p of POWERS)worlds[SEATS[p]].owner=worlds[SEATS[p]].mandate=p;
 const start={garde:'OR-11',ardoise:'OR-36',cobalt:'OR-27',cuivre:'OR-38',aurore:'OR-31',givre:'OR-31',convois:'OR-41'};
 const ships=Object.fromEntries(Object.entries(SQUADRONS).map(([id,k])=>{const q=s.ships?.[id]??{},at=WORLDS[q.at]?q.at:start[id],way=Array.isArray(q.way)&&q.way.length&&q.way.every((w,i)=>near[i?q.way[i-1]:at]?.includes(w))?[...q.way]:null;return [id,{at,way,gone:way?num(q.gone,0,0,99):0,force:num(q.force,k.top*.9,1,k.top),task:WORLDS[q.task]?q.task:null,order:Boolean(q.order)}];}));
 for(const id of CONTESTED){const c=s.worlds?.[id]?.closed,q=SQUADRONS[c?.ship];if(q&&q.by===c.by&&c.by!==worlds[id].owner&&ships[c.ship].at===id&&!ships[c.ship].way)worlds[id].closed={by:c.by,ship:c.ship,since:Math.floor(num(c.since,0,0,1e9)),run:num(c.run,-99,-99,1e9),evac:Boolean(c.evac),held:Boolean(c.held),why:num(c.why,0,0,1e9)};}
 const ties=Object.fromEntries(PAIRS.map(k=>{const q=s.ties?.[k]??{};return [k,{heat:num(q.heat,T0[k],0,100),state:['peace','war','truce','pact'].includes(q.state)?q.state:'peace',until:num(q.until,0,0,1e9),weary:num(q.weary,0,0,999),why:num(q.why,0,0,1e9)}];}));
 let convoys=(Array.isArray(s.convoys)?s.convoys:[]).filter(c=>WORLDS[c?.to]&&Number.isFinite(c.left)).slice(0,6).map(c=>({to:c.to,left:c.left,units:num(c.units,35,1,60)})),serial=num(s.serial,1,1,1e9),news=(Array.isArray(s.news)?s.news:[]).filter(e=>e&&Number.isSafeInteger(e.n)&&typeof e.k==='string').slice(-NEWS_KEPT);
 const tie=(a,b)=>ties[pairOf(a,b)],atWar=(a,b)=>a!==b&&tie(a,b).state==='war',wars=p=>PAIRS.filter(k=>ties[k].state==='war'&&(!p||k.split('|').includes(p))),holds=p=>CONTESTED.filter(w=>worlds[w].owner===p);
 let today=[];
 const tell=(d,k,x={})=>{const e={n:serial++,d,k,...x};news.push(e);if(news.length>NEWS_KEPT)news.shift();today.push(e);return e;};
 const heat=(a,b,n)=>{if(a===b)return;const t=tie(a,b);t.heat=clamp(t.heat+n);};
 const sway=(w,p,n)=>{if(worlds[w]&&p in worlds[w].inf)worlds[w].inf[p]=clamp(worlds[w].inf[p]+n);};
 const go=(id,to)=>{const q=ships[id];if(q.way||q.at===to)return false;q.way=road(q.at,to).way;q.gone=0;q.task=to;return true;};
 const open=(w,d,k,x={})=>{const c=worlds[w].closed;if(!c)return;worlds[w].closed=null;worlds[w].rest=d+9;ships[c.ship].order=false;tell(d,k,{w,a:c.by,b:worlds[w].owner,c:c.why,...x});};
 const flee=(id,d)=>{const q=ships[id],p=SQUADRONS[id].by;for(const w of CONTESTED)if(worlds[w].closed?.ship===id)worlds[w].closed=null;q.way=null;q.order=false;q.task=null;const home=[SEATS[p],...holds(p).filter(w=>!worlds[w].closed)].sort((a,b)=>road(q.at,a).length-road(q.at,b).length).find(w=>w!==q.at);if(home)go(id,home);};
 const take=(w,p,d,k,why)=>{const q=worlds[w],was=q.owner;q.closed=null;q.owner=p;q.garrison=2;q.supply=Math.max(q.supply,35);q.dry=0;q.rest=d+20;q.lost=d;q.inf[p]=Math.max(q.inf[p],38);q.inf[was]=clamp(q.inf[was]-18);const e=tell(d,k,{w,a:p,b:was,c:why});q.why=e.n;return e;};
 // Is there an open road from the seat to this world?
 const fed=w=>{const p=worlds[w].owner,seen=new Set([SEATS[p]]),l=[SEATS[p]];while(l.length){const a=l.shift();if(a===w)return true;for(const b of near[a])if(!seen.has(b)&&(b===w||!worlds[b].closed&&!atWar(p,worlds[b].owner))){seen.add(b);l.push(b);}}return false;};
 function clash(att,def,w,d,r){
  const A=ships[att],D=ships[def],pa=SQUADRONS[att].by,pd=SQUADRONS[def].by,help=pd===worlds[w].owner?worlds[w].garrison*6:0,a=A.force*(.8+r()*.4),b=(D.force+help)*(.8+r()*.4),win=a>b?att:def,lose=a>b?def:att;
  ships[win].force=Math.max(8,ships[win].force-12-r()*8);ships[lose].force=Math.max(5,ships[lose].force-30-r()*12);const t=tie(pa,pd);t.weary+=7;heat(pa,pd,5);
  const e=tell(d,'clash',{w,a:SQUADRONS[win].by,b:SQUADRONS[lose].by,s:win,c:worlds[w].closed?.why??t.why});if(worlds[w].closed?.ship===lose)open(w,d,'lifted',{c:e.n});flee(lose,d);return win===att;
 }
 function arrive(id,d,r,standing){
  const q=ships[id],p=SQUADRONS[id].by,w=q.at,x=worlds[w];q.task=null;
  const foes=Object.keys(ships).filter(k=>k!==id&&ships[k].at===w&&!ships[k].way&&(atWar(p,SQUADRONS[k].by)||x.closed?.ship===k&&(x.owner===p||q.order)));
  for(const k of foes){if(p!==SQUADRONS[k].by&&!atWar(p,SQUADRONS[k].by))heat(p,SQUADRONS[k].by,14);if(!clash(id,k,w,d,r))return;}
  if(CONTESTED.includes(w)&&atWar(p,x.owner)&&!x.closed&&x.rest<=d&&q.force>=40){const e=tell(d,'closed',{w,a:p,b:x.owner,s:id,c:tie(p,x.owner).why});x.closed={by:p,ship:id,since:d,run:-99,evac:false,held:false,why:e.n};x.why=e.n;}
 }
 const target=(p,id,d)=>CONTESTED.filter(w=>atWar(p,worlds[w].owner)&&!worlds[w].closed&&worlds[w].rest<=d&&near[w].some(n=>worlds[n].owner===p)).sort((a,b)=>(worlds[a].garrison*2.4+road(ships[id].at,a).length*.5)-(worlds[b].garrison*2.4+road(ships[id].at,b).length*.5))[0];
 const front={
  owner:w=>worlds[w]?.owner,
  get worlds(){return Object.fromEntries(Object.entries(worlds).map(([id,q])=>[id,{...q,inf:{...q.inf},closed:q.closed?{...q.closed}:null,fed:fed(id),seat:!CONTESTED.includes(id)}]));},
  get squadrons(){return Object.entries(ships).map(([id,q])=>{let a=q.at,b=q.at,t=0;if(q.way){let left=q.gone;for(const n of q.way){const l=span(a,n);if(left<l){b=n;t=left/l;break;}left-=l;a=b=n;}}return {id,...SQUADRONS[id],...q,way:q.way?[...q.way]:null,to:q.way?.at(-1)??null,place:{a,b,t}};});},
  get ties(){return structuredClone(ties);},get wars(){return wars().map(k=>k.split('|'));},get convoys(){return convoys.map(c=>({...c}));},
  get news(){return news.map(e=>({...e}));},
  // What led to an event, the nearest cause first.
  chain(e){const l=[];let q=e;while(q?.c&&l.length<6){const n=q.c;q=news.find(k=>k.n===n&&k.n<q.n);if(q)l.push({...q});}return l;},
  tie:(a,b)=>a===b?null:{...tie(a,b)},
  day(d,{standing={},frozen=null,held=[]}={}){
   today=[];const r=rng(`front:${seed}:${d}`);
   // Quarrels: they cool toward their habit, an incident heats them, and beyond a point somebody closes a road.
   for(const k of PAIRS){const t=ties[k],[a,b]=k.split('|');
    if(t.state==='truce'||t.state==='pact'){t.heat=clamp(t.heat+(T0[k]*.6-t.heat)*.05);if(d>=t.until){tell(d,'ended',{a,b,x:t.state,c:t.why});t.state='peace';}continue;}
    if(t.state==='war'){t.weary+=1;if(t.weary>=WEARY){front.settleWar(a,b,d,'truce');}continue;}
    const sour=a==='uscm'||b==='uscm'?Math.max(0,-20-(standing[a==='uscm'?b:a]??0))*.25:0;t.heat=clamp(t.heat+(T0[k]+sour-t.heat)*.03+(r()-.5)*2);
   }
   if(r()<.11){const l=PAIRS.filter(k=>ties[k].state==='peace');if(l.length){let n=r()*l.reduce((x,k)=>x+T0[k],0),k=l.at(-1);for(const q of l){n-=T0[q];if(n<=0){k=q;break;}}const [a,b]=k.split('|'),flip=r()<.5,w=CONTESTED[Math.floor(r()*CONTESTED.length)],e=tell(d,'incident',{w,a:flip?b:a,b:flip?a:b,x:INCIDENTS[Math.floor(r()*INCIDENTS.length)]});ties[k].heat=clamp(ties[k].heat+16+r()*16);ties[k].why=e.n;}}
   for(const k of PAIRS){const t=ties[k],[a,b]=k.split('|');if(t.state==='peace'&&t.heat>=76&&wars().length<MAX_WARS&&!wars(a).length&&!wars(b).length){t.state='war';t.weary=0;const e=tell(d,'war',{a,b,c:t.why});t.why=e.n;}}
   // Squadrons: hurt ones go home, the others answer a siege, or open one.
   for(const [id,q] of Object.entries(ships)){
    const k=SQUADRONS[id],p=k.by;
    if(q.way){q.gone+=SPEED;const l=q.way.reduce((x,w,i)=>x+span(i?q.way[i-1]:q.at,w),0);if(q.gone>=l-1e-9){q.at=q.way.at(-1);q.way=null;q.gone=0;arrive(id,d,r,standing);}continue;}
    const busy=worlds[q.at].closed?.ship===id;if(busy)continue;
    if(worlds[q.at].owner===p||p==='uscm'&&!q.order)q.force=Math.min(k.top,q.force+(holds(p).length?3:5));
    if(q.order){if(d>=q.stay)q.order=false;continue;}
    if(q.force<45){if(worlds[q.at].owner!==p)flee(id,d);continue;}
    const cry=CONTESTED.find(w=>worlds[w].closed&&worlds[w].owner===p&&w!==q.at&&!Object.entries(ships).some(([n,z])=>n!==id&&SQUADRONS[n].by===p&&z.task===w));
    if(cry&&q.force>=60&&r()<.4){go(id,cry);continue;}
    if(p!=='uscm'&&wars(p).length&&holds(p).length<4&&q.force>=52&&r()<.5){const w=target(p,id,d);if(w){if(q.at===w)arrive(id,d,r,standing);else go(id,w);continue;}}
    if(r()<.05){const l=[SEATS[p],...holds(p)].filter(w=>w!==q.at);if(l.length)go(id,l[Math.floor(r()*l.length)]);}
   }
   // Worlds: a closed road starves, an open one feeds; assaults come every few days.
   for(const w of CONTESTED){const q=worlds[w],c=q.closed,post=held.includes(w);
    if(frozen===w)continue;
    if(c){const s2=ships[c.ship],n=d-c.since;q.supply=clamp(q.supply-(post&&q.owner==='uscm'?4:6));s2.force=Math.max(5,s2.force-.8-q.garrison*.25);
     if(s2.force<30||!atWar(c.by,q.owner)){open(w,d,'lifted');flee(c.ship,d);continue;}
     if(n>=ASSAULT_AFTER&&(n-ASSAULT_AFTER)%ASSAULT_EVERY===0&&q.garrison>0){const strong=q.garrison*17*(q.supply>25?1:.6)*(post&&q.owner==='uscm'?1.2:1);if(r()<s2.force/(s2.force+strong)){q.garrison--;c.held=false;tell(d,'assault',{w,a:c.by,b:q.owner,c:c.why});}else s2.force=Math.max(5,s2.force-7);}
     if(q.garrison<=0){const was=q.owner,e=take(w,c.by,d,'fell',c.why);tie(c.by,was).weary+=16;tie(c.by,was).why=e.n;continue;}
    }else q.supply=clamp(q.supply+(fed(w)?5:-3));
    q.dry=q.supply<=0?q.dry+1:0;if(q.dry===1){const e=tell(d,'dry',{w,b:q.owner,c:q.why});q.why=e.n;}
    if(!c&&q.supply>40&&d%7===0&&q.garrison<Math.min(4,1+Math.floor(q.inf[q.owner]/28)))q.garrison++;
    q.inf[q.owner]=clamp(q.inf[q.owner]+(q.supply>30?.25:-.8),0,q.supply>30?Math.max(75,q.inf[q.owner]):100);for(const p of POWERS)if(p!==q.owner&&q.inf[p]>12)q.inf[p]=Math.max(12,q.inf[p]-.06);
    if(!c&&q.dry>=6&&q.owner!=='colonists'&&r()<.15){take(w,'colonists',d,'revolt',q.why);q.mandate='colonists';q.supply=45;continue;}
    if(!c&&q.rest<=d){const p=POWERS.filter(k=>k!==q.owner).sort((a,b)=>q.inf[b]-q.inf[a])[0];if(q.inf[p]>=q.inf[q.owner]+25){take(w,p,d,'charter',q.why);q.mandate=p;}}
   }
   convoys=convoys.filter(c=>{c.left-=1;if(c.left>0)return true;const q=worlds[c.to],x=q.closed,guard=ships.garde.at===c.to&&!ships.garde.way;
    if(x&&r()<(guard?.15:.45)){tell(d,'seized',{w:c.to,a:x.by,b:'uscm',c:x.why});heat('uscm',x.by,8);}else{q.supply=clamp(q.supply+c.units);q.dry=0;sway(c.to,'uscm',4);tell(d,'fed',{w:c.to,a:'uscm',b:q.owner,c:x?.why??0});}return false;});
   return today;
  },
  settleWar(a,b,d,state='truce',why=0,days=TRUCE_DAYS){
   const t=tie(a,b),was=t.state;t.state=state;t.until=d+days;t.weary=0;t.heat=Math.min(t.heat,35);const e=tell(d,state,{a,b,c:why||t.why});t.why=e.n;
   if(was==='war')for(const w of CONTESTED){const c=worlds[w].closed;if(c&&pairOf(c.by,worlds[w].owner)===pairOf(a,b)){const k=c.ship;open(w,d,'lifted',{c:e.n});flee(k,d);}}return e;
  },
  // Orders waiting at the front. A siege always offers a way in; a lost world always offers a way back.
  missions(standing={}){
   const l=[];for(const w of CONTESTED){const q=worlds[w],c=q.closed;
    if(c){if((standing[q.owner]??0)<=EMBARGO&&q.owner!=='uscm'||c.by==='uscm')continue;const make=t=>l.push(frontMission(t,w,c.by,q.owner,c.since));if(q.supply<70&&c.run<c.since)make('run');if(q.garrison>1&&!c.held)make('hold');make('relieve');if(q.garrison<=1&&!c.evac)make('evac');}
    else if(q.owner!==q.mandate&&q.owner!=='uscm'&&(q.mandate==='uscm'||(standing[q.mandate]??0)>EMBARGO))l.push(frontMission('retake',w,q.owner,q.mandate,q.lost));}
   return l;
  },
  live(id,standing){return front.missions(standing).some(m=>m.id===id);},
  settle(id,ok,d){
   const m=frontOrder(id);if(!m)return null;today=[];const {type,by,holder,since}=m.front,q=worlds[m.worldId],c=q.closed;
   if(type==='retake'){if(q.owner!==by||c)return null;if(!ok){q.garrison=Math.min(GARRISON_TOP,q.garrison+1);return null;}const e=take(m.worldId,holder,d,'retaken',q.why);sway(m.worldId,'uscm',12);heat('uscm',by,10);front.breach(by,d,e.n);return e;}
   if(!c||c.by!==by||c.since!==since)return null;const s2=ships[c.ship];
   if(!ok){if(type==='run')q.supply=clamp(q.supply-8);else q.garrison=Math.max(1,q.garrison-1);return tell(d,'setback',{w:m.worldId,a:by,b:holder,c:c.why});}
   heat('uscm',by,type==='relieve'?12:5);front.breach(by,d,c.why);sway(m.worldId,'uscm',7);sway(m.worldId,holder,5);
   if(type==='run'){q.supply=clamp(q.supply+50);q.dry=0;c.run=d;return tell(d,'ran',{w:m.worldId,a:'uscm',b:by,c:c.why});}
   if(type==='hold'){q.garrison=Math.min(GARRISON_TOP,q.garrison+1);s2.force=Math.max(5,s2.force-24);c.held=true;return tell(d,'held',{w:m.worldId,a:'uscm',b:by,c:c.why});}
   if(type==='evac'){c.evac=true;sway(m.worldId,'colonists',10);return tell(d,'evac',{w:m.worldId,a:'uscm',b:by,c:c.why});}
   s2.force=Math.max(12,s2.force-38);const k=c.ship;open(m.worldId,d,'relieved',{a:'uscm',b:by});flee(k,d);return news.at(-1);
  },
  // Acting against a power one has signed with tears the paper up.
  breach(p,d,why=0){const t=p!=='uscm'&&POWERS.includes(p)?tie('uscm',p):null;if(!t||t.state!=='pact'&&t.state!=='truce')return false;t.state='peace';t.heat=clamp(t.heat+30);const e=tell(d,'broken',{a:'uscm',b:p,c:why});t.why=e.n;return true;},
  effort(w,p,n){sway(w,p,n);},
  // Cargo sold or landed by the section feeds the world that receives it.
  feed(w,units){const q=worlds[w];if(!q||!(units>0))return;q.supply=clamp(q.supply+units*.8);q.dry=0;sway(w,'uscm',Math.min(3,units*.15));},
  quote(piece,w,{standing={},wallet={req:0,credits:0}}={}){
   const q=worlds[w];if(!q||!ORDER_PIECES.includes(piece))return {ok:false,reason:'none'};const c=ORDER_COST[piece],by=q.closed?.by,friend=q.owner==='uscm'||(standing[q.owner]??0)>EMBARGO,out={cost:c};
   let why=null;
   if(piece==='garrison')why=q.owner!=='uscm'?'theirs':q.garrison>=GARRISON_TOP||!CONTESTED.includes(w)?'full':q.closed?'closed':null;
   else if(piece==='convoy'){const l=road('OR-11',w).length;out.days=Math.max(1,Math.ceil(l/CONVOY_SPEED));why=!friend?'refused':convoys.some(k=>k.to===w)?'sent':convoys.length>=3?'busy':q.supply>=95||!CONTESTED.includes(w)?'fed':null;}
   else if(piece==='wing'){const g=ships.garde;out.days=Math.max(1,Math.ceil(road(g.at,w).length/SPEED));why=g.way?'sailing':g.at===w?'here':g.force<45?'hurt':!friend?'refused':null;}
   else{const a=by??'uscm',b=q.owner;if(a===b)why='ours';else{const t=tie(a,b),low=Math.min(a==='uscm'?100:standing[a]??0,b==='uscm'?100:standing[b]??0);out.pair=[a,b];out.pact=!by;why=!by&&t.state!=='peace'&&t.state!=='war'?'signed':low<(by?-15:15)?'deaf':null;}}
   if(!why&&((c.req??0)>wallet.req||(c.credits??0)>wallet.credits))why='funds';return why?{...out,ok:false,reason:why}:{...out,ok:true};
  },
  order(piece,w,d,ctx){
   const r=front.quote(piece,w,ctx);if(!r.ok)return r;today=[];
   if(piece==='garrison'){worlds[w].garrison++;sway(w,'uscm',3);tell(d,'landed',{w,a:'uscm',b:'uscm'});}
   else if(piece==='convoy')convoys.push({to:w,left:r.days,units:35});
   else if(piece==='wing'){go('garde',w);ships.garde.order=true;ships.garde.stay=d+r.days+12;}
   else front.settleWar(...r.pair,d,r.pact?'pact':'truce',worlds[w].closed?.why??0,r.pact?PACT_DAYS:TRUCE_DAYS);
   return {...r,events:today};
  },
  // Prices: a closed or hungry world pays for what it lacks; a signed paper opens the doors a little wider.
  price(w){const q=worlds[w];if(!q)return {};const lack=q.closed?1:q.supply<45?.6:0,t=q.owner==='uscm'?null:tie('uscm',q.owner),pact=t?.state==='pact'?.95:1;return Object.fromEntries(['ore','alloy','parts','water','food','medical'].map(g=>[g,(1+(SCARCE[g]??-.15)*lack)*pact]));},
  premium(w){const q=worlds[w];return !q?1:q.closed?1.5:q.owner!==q.mandate||wars(q.owner).length&&CONTESTED.includes(w)?1.2:1;},
  checkpoint(){return structuredClone({version:1,worlds,ships,ties,convoys,serial,news});}
 };
 for(const [id,q] of Object.entries(ships))q.stay=num(s.ships?.[id]?.stay,0,0,1e9);
 return front;
}
