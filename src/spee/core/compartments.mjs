// Logical compartment graph; conservative connectivity, not geometric portal clipping.
export function createDeckNetwork(){return {rooms:[{id:'aft',circuit:'a'},{id:'fore',circuit:'b'}],portals:[{id:'door',a:'aft',b:'fore',open:false}],circuits:{a:true,b:true},emergency:true};}
export function reachable(s,start){const ids=new Set(s.rooms.map(r=>r.id));if(!ids.has(start))throw Error('Unknown room');const seen=new Set([start]),queue=[start];while(queue.length){const a=queue.shift();for(const p of s.portals){if(!p.open)continue;const b=p.a===a?p.b:p.b===a?p.a:null;if(b!==null&&ids.has(b)&&!seen.has(b)){seen.add(b);queue.push(b);}}}return [...seen];}
export function setPortal(s,id,open){if(typeof open!=='boolean'||!s.portals.some(p=>p.id===id))throw Error('Invalid portal');return {...s,portals:s.portals.map(p=>p.id===id?{...p,open}:p)};}
export function setCircuit(s,id,on){if(typeof on!=='boolean'||!Object.hasOwn(s.circuits,id))throw Error('Invalid circuit');return {...s,circuits:{...s.circuits,[id]:on}};}
export function roomLighting(s,id){const r=s.rooms.find(r=>r.id===id);if(!r)throw Error('Unknown room');return s.circuits[r.circuit]?'normal':s.emergency?'emergency':'dark';}
export function advanceDoor(position,target,dt,speed=1){if(![position,target,dt,speed].every(Number.isFinite)||position<0||position>1||target<0||target>1||dt<0||speed<=0)throw Error('Invalid door motion');return position+Math.sign(target-position)*Math.min(Math.abs(target-position),dt*speed);}
export function terminalCommand(s,{room,action,target,on}){if(roomLighting(s,room)!=='normal')throw Error('Terminal unpowered');if(action==='circuit')return setCircuit(s,target,on);if(action==='portal')return setPortal(s,target,on);throw Error('Unknown command');}

 // Original colony portal controller; separate from historical training deck.
export function createColonyPortalNetwork(){
 return {rooms:[{id:'arrival',circuit:'a'},{id:'service',circuit:'b'},{id:'airlock',circuit:'b'},{id:'exterior',circuit:'c'}],circuits:{a:true,b:true,c:true},emergency:true,portals:[
 {id:'service-door',a:'arrival',b:'service',circuit:'a',kind:'sliding',open:false,locked:false,position:0,target:0},
 {id:'inner-airlock',a:'service',b:'airlock',circuit:'b',kind:'airlock',group:'airlock-1',open:false,locked:false,position:0,target:0},
 {id:'outer-airlock',a:'airlock',b:'exterior',circuit:'b',kind:'airlock',group:'airlock-1',open:false,locked:false,position:0,target:0}
 ]};
}
export function requestColonyPortal(s,id,open){
 const p=s.portals.find(x=>x.id===id);if(!p||typeof open!=='boolean')throw Error('Invalid portal request');
 if(!s.circuits[p.circuit]||p.locked)return {state:s,accepted:false,reason:'unavailable'};
 if(open&&p.group&&s.portals.some(x=>x.id!==id&&x.group===p.group&&(x.position>0||x.target>0)))return {state:s,accepted:false,reason:'interlock'};
 return {state:{...s,portals:s.portals.map(x=>x.id===id?{...x,target:Number(open),open:open&&x.position===1}:x)},accepted:true};
}
export function tickColonyPortals(s,dt){
 if(!Number.isFinite(dt)||dt<0||dt>1)throw Error('Invalid portal tick');
 return {...s,portals:s.portals.map(p=>{const position=s.circuits[p.circuit]?advanceDoor(p.position,p.target,dt):p.position;return {...p,position,open:position===1&&p.target===1};})};
}

// Original 6-sector Silent Colony compartment network (V163); compatible with colony portal helpers.
export function createSilentColonySixSectorNetwork(){
 return {
  rooms:[
   {id:'S1',circuit:'a'},{id:'airlock-north-chamber',circuit:'a'},{id:'S2',circuit:'a'},
   {id:'S3',circuit:'b'},{id:'S4',circuit:'b'},{id:'S5',circuit:'c'},{id:'S6',circuit:'c'}
  ],
  circuits:{a:true,b:true,c:true},
  emergency:true,
  portals:[
   {id:'airlock-north-outer',a:'S1',b:'airlock-north-chamber',circuit:'a',kind:'airlock',group:'airlock-north',open:false,locked:false,position:0,target:0},
   {id:'airlock-north-inner',a:'airlock-north-chamber',b:'S2',circuit:'a',kind:'airlock',group:'airlock-north',open:false,locked:false,position:0,target:0},
   {id:'admin-habitat',a:'S2',b:'S3',circuit:'a',kind:'sliding',open:false,locked:false,position:0,target:0},
   {id:'admin-service',a:'S2',b:'S4',circuit:'b',kind:'sliding',open:false,locked:false,position:0,target:0},
   {id:'habitat-research',a:'S3',b:'S5',circuit:'b',kind:'sliding',open:false,locked:false,position:0,target:0},
   {id:'service-research',a:'S4',b:'S5',circuit:'b',kind:'sliding',open:false,locked:false,position:0,target:0},
   {id:'extract-west',a:'S4',b:'S6',circuit:'c',kind:'sliding',open:false,locked:false,position:0,target:0},
   {id:'extract-east',a:'S5',b:'S6',circuit:'c',kind:'sliding',open:false,locked:false,position:0,target:0},
   {id:'duct-s1-s4',a:'S1',b:'S4',circuit:'b',kind:'low-duct',posture:'prone',open:true,locked:false,position:1,target:1}
  ]
 };
}

