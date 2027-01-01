// Original connectors for the playable section of each hull. Metres in a local
// deck frame, +X port and +Z towards the bridge. The curved hulls use the
// tangent of the crown so that their decks never float in the central void.
const PI=Math.PI,HALF=PI/2;
const wrap=t=>Math.atan2(Math.sin(t),Math.cos(t));
export const DECK_MARKS='ABCD';
export const ROOM_LABELS={
 bridge:['Passerelle','Bridge'],ops:['Opérations','Operations'],atlas:['Atlas','Chart room'],admin:['Administration','Administration'],
 briefing:['Briefing','Briefing'],radio:['Communications','Communications'],radar:['Détection','Sensors'],lift:['Ascenseur','Lift'],hoist:['Monte-charge','Freight lift'],
 cryo:['Cryostase','Cryogenics'],bunks:['Dortoir','Berthing'],locker:['Vestiaire','Lockers'],mess:['Mess','Galley'],med:['Infirmerie','Infirmary'],
 iso:['Isolement','Isolation'],ready:['Quart de veille','Watch room'],arsenal:['Armurerie','Armoury'],workshop:['Atelier','Workshop'],
 hold:['Soute','Cargo bay'],bay:['Hangar','Hangar'],airlock:['Sas de quai','Dock lock'],dock:['Arrimage','Docking'],range:['Pas de tir','Range'],
 reactor:['Réacteur','Reactor'],port:['Propulsion bâbord','Port drive'],starboard:['Propulsion tribord','Starboard drive'],grid:['Tableau électrique','Switchboard'],
 cooling:['Refroidissement','Cooling'],eva:['Sas EVA','EVA lock'],gear:['Train','Undercarriage'],lab:['Laboratoire','Laboratory'],
 sample:['Échantillons','Samples'],bio:['Biologie','Biology'],cells:['Confinement','Containment'],rescue:['Sauvetage','Rescue'],emergency:['Secours','Emergency'],
 archive:['Archives','Archives'],spares:['Pièces de rechange','Stores'],packing:['Conditionnement','Packing'],tow:['Treuils','Winches'],
 ballast:['Ballast','Ballast'],hydro:['Hydroponie','Hydroponics'],vault:['Conservation','Vault'],skiff:['Cabine','Cabin'],tender:['Navette','Tender'],
 vent:['Conduit','Duct'],spine:['Coursive','Passage'],ladder:['Échelle','Ladder'],battery:['Batterie','Battery'],
 array:['Réseau','Array'],drum:['Chambre annulaire','Ring chamber'],chamber:['Alvéole','Cell'],resonator:['Résonateur','Resonator'],
};
export function roomLabel(key,lang='fr'){return ROOM_LABELS[key]?.[+(lang==='en')]??key;}
const operations={
 bridge:'helm',ops:'diagnose',atlas:'destination',admin:'service',briefing:'exercise',radio:'return',radar:'scan',lift:'lift',hoist:'hoist',
 cryo:'triage',bunks:'watch',locker:'guard',mess:'relief',med:'triage',iso:'decon',ready:'guard',arsenal:'reload',workshop:'gear',
 hold:'freight',bay:'passenger',airlock:'passenger',dock:'service',range:'exercise',reactor:'trim',port:'port',starboard:'starboard',
 grid:'diagnose',cooling:'cool',eva:'hull',gear:'gear',lab:'scan',sample:'sensors',bio:'triage',cells:'guard',rescue:'passenger',
 emergency:'hull',archive:'destination',spares:'gear',packing:'freight',tow:'freight',ballast:'trim',hydro:'relief',vault:'decon',tender:'passenger',
 battery:'trim',array:'scan',drum:'diagnose',chamber:'triage',resonator:'sensors',
};
// Forward work bay, then three starboard/port pairs along the spine.
// An installation never appears twice. The console choices are duty controls,
// independent of the out-of-patrol career desks on the Vesta.
const command='bridge ops atlas lift radio briefing admin';
const habitat='cryo med locker lift mess iso bunks';
const operationsDeck='bay arsenal workshop lift hold range hoist';
const drive='reactor port starboard lift cooling eva hoist';
const merchant='hold packing workshop lift airlock spares hoist';
const industrial='reactor port starboard lift tow eva gear';
const schedules={
 carrier:[command,habitat,operationsDeck,drive],
 escort:['bridge ops radar lift atlas briefing ready',habitat,'bay arsenal workshop lift hold dock hoist',drive],
 freight:['bridge ops atlas lift radio dock admin',habitat,merchant,drive],
 relief:['bridge ops atlas lift radio radar admin','med cryo iso lift locker bio bunks','rescue workshop lab lift hold dock hoist',drive],
 survey:['bridge ops atlas lift radar archive radio','cryo med iso lift mess hydro bunks','lab sample bio lift hold dock hoist',drive],
 ark:['bridge ops atlas lift radio archive admin','cryo med iso lift mess locker bunks','hydro vault workshop lift hold dock hoist',drive],
 tug:['bridge ops cryo lift mess med atlas','hold airlock locker lift bunks tender dock',industrial],
 arc:['bridge drum array lift archive resonator atlas','chamber cells iso lift bio vault hold','reactor port starboard lift cooling eva gear'],
};
const special={
 'vesta-6':[command,habitat,operationsDeck,drive],
 sulaco:[command,'cryo med locker lift mess bunks hoist','bay arsenal workshop lift hold range hoist','reactor port starboard lift cooling eva gear'],
 nostromo:['bridge ops cryo lift mess med atlas','hold airlock locker lift bunks tender dock',industrial],
 'corbelan-iv':['bridge ops atlas lift radio ready dock','cryo locker mess lift med iso bunks','hold workshop airlock lift packing tow hoist',drive],
 auriga:['bridge ops atlas lift radio archive admin','med cells iso lift cryo locker bunks','lab sample bio lift hold hydro hoist',drive],
 betty:['bridge ops atlas lift radio ready radar','cryo med locker lift mess iso bunks','hold packing workshop lift dock tow hoist',drive],
 prometheus:['bridge ops atlas lift radar archive radio','med cryo locker lift mess iso bunks','lab sample bio lift hold bay hoist',drive],
 covenant:['bridge ops atlas lift radio archive admin','cryo med iso lift mess bio bunks','hydro vault workshop lift hold bay hoist',drive],
};
export function deckToHull(plan,p){
 return plan.arc?{x:p.z,y:p.y,z:plan.origin-p.x,yaw:wrap((p.yaw??0)+HALF)}:{x:p.x,y:p.y,z:p.z,yaw:p.yaw??0};
}
export function hullToDeck(plan,p){
 return plan.arc?{x:plan.origin-p.z,y:p.y,z:p.x,yaw:wrap((p.yaw??0)-HALF)}:{x:p.x,y:p.y,z:p.z,yaw:p.yaw??0};
}
const cache=new WeakMap();
export function patrolPlan(q){
 if(!q||q.family!=='ship'||q.remote||!q.top||q.key==='ud4l')return null;
 if(cache.has(q))return cache.get(q);
 const [w,h,l]=q.size,arc=q.shape==='arc',life=q.shape==='lifeboat',compact=life||q.shape==='skiff',tug=q.shape==='tug';
 const sul=q.key==='sulaco',nost=q.key==='nostromo';
 const bank=compact?['skiff']:(special[q.key]??schedules[q.shape]);
 const height=compact?2.36:arc?2.65:2.72,pitch=height+.43;
 const center=compact?h*.495:sul?28.2:nost?24.4:arc?h*.5:h*.49;
 const top=center+((bank.length-1)*pitch-height)/2;
 const x=compact?w*(life?.246:.104):arc?5.62:sul?5.48:nost?6.24:Math.min(w*.15,tug?7.4:9.55);
 const fore=compact?l*.269:arc?11.2:sul?17:nost?11.4:Math.min(18,l*.106);
 const span=compact?l*.653:arc?24.2:nost?27.7:sul?33.2:Math.min(35,21+l*.054);
 const aft=fore-span,aisle=compact?.76:1.28;
 const bridge=compact?life?3.5:5.48:arc?7.96:8.55;
 const gate=fore-bridge,bay=(gate-aft)/3;
 const style=arc?'arc':tug||q.shape==='freight'?'industrial':['survey','ark','relief'].includes(q.shape)?'research':'naval';
 const plan={id:q.id,key:q.key,shape:q.shape,serial:q.serialLabel,style,arc,compact,origin:arc?-w*.377:0,x,aft,fore,gate,aisle,span,bay,height,pitch,
  decks:[],consoles:[],doors:[],seats:[],rowCount:compact?0:3};
 for(const [index,str] of bank.entries()){
  const y=top-index*pitch,letters=DECK_MARKS[index],d={index,letter:letters,y,height,rooms:[],walls:[],doors:[],fixtures:[],consoles:[],ducts:[]};
  const room=(key,x0,x1,z0,z1,side=0)=>{const a={key,id:letters+(d.rooms.length+1),x0,x1,z0,z1,side,deck:index};d.rooms.push(a);return a;};
  const wall=(cx,cz,w,l,base=0,h=height,kind='wall')=>{d.walls.push({x:cx,z:cz,w,l,base,h,kind});};
  const fixture=(kind,x,z,w,l,other={})=>{d.fixtures.push({kind,x,z,w,l,...other});};
  const door=(x,z,side=0,space=1.65,room=null)=>{
   const a={id:plan.doors.length,x,z,side,space,deck:index,room};
   plan.doors.push(a);d.doors.push(a);
  };
  const consoleAt=(r,key,cx,z,side,options={})=>{
   const w=side?.65:.84,l=side?.88:.47;
   const obj={id:r.id+'-'+(d.consoles.length+1),deck:index,room:r.key,roomId:r.id,op:key,x:cx,z,side,w,l,...options};
   d.consoles.push(obj);plan.consoles.push(obj);
   if(!obj.flush)fixture('desk',cx,z,w,l,{id:obj.id});
  };
  plan.decks.push(d);
  wall(x,(aft+fore)/2,.14,span);wall(-x,(aft+fore)/2,.14,span);
  wall(0,aft,2*x,.14);wall(0,fore,2*x,.14,0,index===0?.73:height);
  const [big,...pairs]=str.split(' '),hall=room(big,-x,x,gate,fore);
  if(index===0){
   const count=q.seats?.length??(life?3:compact?6:12),rows=Math.ceil(count/2),step=(bridge-(compact?2.15:3.1))/Math.max(1,rows-1);
   const shift=compact?x*.57:1.27;
   for(let j=0;j<count;j++){
    const side=j%2?-1:1,px=side*shift,pz=fore-1.3-Math.floor(j/2)*step;
    const pose={x:px,y:y+1.18,z:pz,yaw:0};plan.seats.push(pose);
    fixture('seat',px,pz,compact?.56:.71,.65,{index:j});
   }
   if(!compact){
    for(const a of [-1,1]){
     fixture('watchbank',a*(x-.54),fore-2.37,.82,3.54,{side:a});
     fixture('station',a*(x*.5+1),fore-.74,Math.min(x-3.97,4.23),1.16,{side:a});
    }
   }
   consoleAt(hall,'helm',0,fore-.36,0);
   for(const a of [-1,1])fixture('dash',a*shift,fore-.39,compact?.75:1.22,.68,{side:a});
  }
  if(compact){
   const rr=room(life?'cryo':'hold',-x,x,aft,gate);
   fixture(life?'uprightPod':'aftStores',0,aft+.241,1.022,.293);
   const ops=['restore','scan','triage','freight','passenger','diagnose','trim','service'];
   const n=(gate-aft-.4)/4;
   for(let j=0;j<8;j++){
    const side=j%2?-1:1,z=gate-.18-n*(.5+Math.floor(j/2));
    consoleAt(rr,ops[j],side*(x-.3),z,side);
   }
   for(let a=0;a<4;a++)for(let b=0;b<2;b++){
    const side=b===0?1:-1,z=gate-.18-n*(.5+a);
    consoleAt(rr,'socket',side*(x-.157),z,side,{logical:a,port:b,flush:true,layer:1.81});
   }
   continue;
  }
  const main=room('spine',-aisle,aisle,aft,gate);
  for(const a of [-1,1])wall(a*((x+.98)/2),gate,x-.98,.14);
  door(0,gate,0,1.96,hall);
  if(index){
   const service={cryo:['triage','guard'],med:['triage','decon'],rescue:['passenger','triage'],hold:['freight','passenger'],
    bay:['passenger','service'],lab:['scan','sensors'],hydro:['relief','decon'],chamber:['triage','guard'],reactor:['trim','cool']}[big];
   for(const [i,a] of [-1,1].entries()){
    consoleAt(hall,service[i],a*(x-.4),gate+bridge*.47,a);
    const rim=Math.min(x-2.22,5.8),width=Math.min(rim-.95,2.95);
    fixture(big,a*(rim-width*.5),gate+bridge*.59,width,bridge*.47,{side:a});
   }
  }
  // The slot labels A1..D2 remain those of the electrical bus on short ships.
  for(let bus=index;bus<4;bus+=bank.length)for(const [port,a] of [1,-1].entries()){
   const z=gate+(bus===index?1.34:3.27);
   consoleAt(hall,'socket',a*(x-.4),z,a,{logical:bus,port});
  }
  for(const [j,key] of pairs.entries()){
   const side=j%2?1:-1,row=j>>1,z1=gate-row*bay,z0=z1-bay,z=(z0+z1)/2;
   const r=room(key,side>0?aisle:-x,side>0?x:-aisle,z0,z1,side);
   const mid=side*(x+aisle)*.5,w=x-aisle,slit=(bay-1.68)/2;
   if(row>0){
    if(index===bank.length-1&&side===1&&row===1){
     const n=(w-1.32)*.5;
     for(const a of [-1,1])wall(mid+a*(w-n)*.5,z1,n,.14);
     wall(mid,z1,1.32,.14,1.03,height-1.03,'duct');
     d.ducts.push({x:mid,z:z1,w:1.32,l:1.76});
    }else wall(mid,z1,w,.14);
   }
   for(const a of [-1,1])wall(side*aisle,z+a*(bay-slit)*.5,.14,slit);
   door(side*aisle,z,side,1.68,r);
   if(key==='lift'||key==='hoist'){
    for(const delta of [-1,1]){
     const target=index+delta;
     if(!bank[target]||!bank[target].includes(key))continue;
     consoleAt(r,key,side*(x-.4),z+side*delta*.67,side,{target});
    }
    fixture(key,mid,z,w-.25,bay-.34,{solid:false,side});
   }else{
    const op=operations[key];
    consoleAt(r,op,side*(x-.4),z,side);
    const art=Math.min(1.16,bay*.2);
    for(const a of [-1,1]){
     if(index===bank.length-1&&side===1&&(row===0&&a===-1||row===1&&a===1))continue;
     const length=Math.min(w-1.6,3.8);
     fixture(key,mid,z+a*(bay*.5-art*.5-.24),length,art,{side,a});
    }
   }
  }
  for(const delta of [-1,1]){
   const target=index+delta;if(!bank[target])continue;
   consoleAt(main,'ladder',delta*.56,aft+.25,0,{target,back:true});
  }
 }
 const entry={x:0,y:top+1.61,z:gate+(compact?.57:2.41),yaw:PI};
 plan.cab={x,a:gate,b:fore,deck:top,entry:deckToHull(plan,entry),slim:false,seats:plan.seats.map(p=>deckToHull(plan,p))};
 // Keep every repair channel available on every deck plan. Damage uses the
 // same six channels as strikeCraft. Short hulls use a single maintenance nook.
 if(!compact){
  const map={sensors:'radar',glass:'ops',gear:'workshop',port:'port',starboard:'starboard',hull:'eva'};
  for(const [key,preferred] of Object.entries(map)){
   if(plan.consoles.some(c=>c.op===key))continue;
   const r=plan.decks.flatMap(d=>d.rooms).find(r=>r.key===preferred)??plan.decks[0].rooms.find(r=>r.side>0);
   const side=r.side,d=plan.decks[r.deck],z=(r.z0+r.z1)*.5+1.02,cx=side*(x-.4);
   const id=r.id+'-R'+key;
   d.fixtures.push({kind:'desk',x:cx,z,w:.65,l:.88,id});
   const c={id,deck:r.deck,room:r.key,roomId:r.id,op:key,x:cx,z,side,w:.65,l:.88};
   d.consoles.push(c);plan.consoles.push(c);
  }
 }
 cache.set(q,plan);return plan;
}
