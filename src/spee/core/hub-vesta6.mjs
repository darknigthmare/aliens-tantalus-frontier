// 4-deck modular USCM hub VESTA-6 prototype (V171): decks A..D, elevator, EVA airlock interlock, isolated checkpoint.
import {box,moveBody} from './collision.mjs';
import {requestColonyPortal,roomLighting,setCircuit,tickColonyPortals} from './compartments.mjs';

export const VESTA6_DECKS=Object.freeze(['A','B','C','D']);
const DECK_CIRCUITS=Object.freeze({A:'deck-a',B:'deck-b',C:'deck-c',D:'deck-d'});
const DECK_STATIONS=Object.freeze({
 A:['bridge-map','vesta6-core','rts-console'],
 B:['cryo-bay','medpod-marceau','mess-hall'],
 C:['armory-m41a','power-loader-bay','ud4l-hangar'],
 D:['fusion-reactor','mensah-workshop','eva-airlock','quarantine-hold']
});

export function createVesta6HubDeck(deck='A'){
 if(!VESTA6_DECKS.includes(deck))throw Error('Invalid VESTA-6 deck');
 const obstacles=[
  box('floor',[-10,-.5,-10],[10,0,10]),box('ceiling',[-10,3.2,-10],[10,3.7,10]),
  box('wall-w',[-10,0,-10],[-9.7,3.2,10]),box('wall-e',[9.7,0,-10],[10,3.2,10]),
  box('wall-s',[-10,0,-10],[10,3.2,-9.7]),box('wall-n',[-10,0,9.7],[10,3.2,10]),
  box('elevator-pillar-w',[-2.2,0,-1.2],[-1.8,3.2,1.2]),
  box('elevator-pillar-e',[1.8,0,-1.2],[2.2,3.2,1.2])
 ];
 return {id:'uscm-hub-vesta6-deck-'+deck.toLowerCase(),deck,spawn:[0,0,-4],stations:[...DECK_STATIONS[deck]],obstacles};
}

export function createVesta6HubNetwork(){
 return {
  rooms:[
   {id:'deck-A',circuit:'deck-a'},
   {id:'deck-B',circuit:'deck-b'},
   {id:'deck-C',circuit:'deck-c'},
   {id:'deck-D',circuit:'deck-d'},
   {id:'eva-chamber',circuit:'deck-d'},
   {id:'space-exterior',circuit:'deck-d'}
  ],
  circuits:{'deck-a':true,'deck-b':true,'deck-c':true,'deck-d':true},
  emergency:true,
  portals:[
   {id:'hangar-bay-door',a:'deck-C',b:'space-exterior',circuit:'deck-c',kind:'sliding',open:false,locked:false,position:0,target:0},
   {id:'eva-inner',a:'deck-D',b:'eva-chamber',circuit:'deck-d',kind:'airlock',group:'vesta6-eva',open:false,locked:false,position:0,target:0},
   {id:'eva-outer',a:'eva-chamber',b:'space-exterior',circuit:'deck-d',kind:'airlock',group:'vesta6-eva',open:false,locked:false,position:0,target:0}
  ]
 };
}

export function createVesta6HubSession(checkpoint=null){
 let deck='B',elevatorDeck='B';
 let marine={x:0,y:0,z:-4,yaw:0};
 let network=createVesta6HubNetwork();
 let stationsVisited=[];
 let kitLoaded=false;
 if(checkpoint!==null){
  if(checkpoint?.version!==1||!VESTA6_DECKS.includes(checkpoint.deck)||!VESTA6_DECKS.includes(checkpoint.elevatorDeck)||!checkpoint.marine||!Array.isArray(checkpoint.network?.portals)||!checkpoint.network?.circuits)throw Error('Invalid VESTA-6 hub checkpoint');
  const m=checkpoint.marine;
  if(![m.x,m.y,m.z,m.yaw].every(Number.isFinite)||Math.abs(m.x)>9.3||Math.abs(m.z)>9.3||m.y<0||m.y>1)throw Error('Invalid hub marine pose');
  deck=checkpoint.deck;
  elevatorDeck=checkpoint.elevatorDeck;
  marine={x:m.x,y:m.y,z:m.z,yaw:m.yaw};
  network=structuredClone(checkpoint.network);
  stationsVisited=Array.isArray(checkpoint.stationsVisited)?[...new Set(checkpoint.stationsVisited.filter(x=>typeof x==='string'))]:[];
  kitLoaded=Boolean(checkpoint.kitLoaded);
 }
 return {
  get state(){
   return {
    deck,elevatorDeck,
    marine:{...marine},
    network:structuredClone(network),
    lighting:Object.fromEntries(VESTA6_DECKS.map(d=>[d,roomLighting(network,'deck-'+d)])),
    stations:[...DECK_STATIONS[deck]],
    stationsVisited:[...stationsVisited],
    kitLoaded,
    readyForDrop:deck==='C'&&kitLoaded&&network.circuits['deck-c']
   };
  },
  move(dx,dz){
   const layout=createVesta6HubDeck(deck);
   const r=moveBody([marine.x,marine.y,marine.z],[dx,0,dz],layout.obstacles,{radius:.32,height:1.8});
   marine={...marine,x:r.position[0],y:r.position[1],z:r.position[2]};
   return this.state;
  },
  travelToDeck(target,{useLadder=false}={}){
   if(!VESTA6_DECKS.includes(target))throw Error('Invalid target deck');
   if(target===deck)return {moved:true,method:'stay',deck};
   const elevatorPowered=Boolean(network.circuits['deck-d']);
   if(!elevatorPowered&&!useLadder)return {moved:false,reason:'elevator_unpowered',deck};
   deck=target;
   if(elevatorPowered&&!useLadder)elevatorDeck=target;
   marine={x:0,y:0,z:-2,yaw:marine.yaw};
   return {moved:true,method:useLadder||!elevatorPowered?'emergency_ladder':'elevator',deck};
  },
  setDeckPower(deckCode,on){
   if(!Object.hasOwn(DECK_CIRCUITS,deckCode))throw Error('Invalid deck power id');
   network=setCircuit(network,DECK_CIRCUITS[deckCode],on);
   return this.state;
  },
  requestPortal(id,open){
   const r=requestColonyPortal(network,id,open);
   if(r.accepted)network=r.state;
   return r.accepted?{accepted:true}:{accepted:false,reason:r.reason};
  },
  tick(dt){network=tickColonyPortals(network,dt);return this.state;},
  interactStation(stationId){
   if(!DECK_STATIONS[deck].includes(stationId))return {ok:false,reason:'wrong_deck'};
   if(!network.circuits[DECK_CIRCUITS[deck]])return {ok:false,reason:'unpowered'};
   if(!stationsVisited.includes(stationId))stationsVisited.push(stationId);
   if(stationId==='armory-m41a')kitLoaded=true;
   return {ok:true,stationId,deck,readyForDrop:deck==='C'&&kitLoaded&&network.circuits['deck-c']};
  },
  checkpoint(){
   return {version:1,deck,elevatorDeck,marine:{...marine},network:structuredClone(network),stationsVisited:[...stationsVisited],kitLoaded};
  }
 };
}
