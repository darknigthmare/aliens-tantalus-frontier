// V204 — The section's fleet (V111): original ships of the March that sail, work, wear out and are refitted while the marine lives his days.
// Pure state machine. Orders are given ship by ship; arrivals do real work in the theatre through the hooks the career lends.
const f=Object.freeze;
export const HOME='OR-11',FLEET_SPEED=.9,YARD_DAYS=12;
export const FLEET=f({
 halde:f({fr:'Halde',en:'Halde',role:'freight',wear:4}),
 marguerite:f({fr:'Marguerite',en:'Marguerite',role:'relief',wear:5}),
 falaise:f({fr:'Falaise',en:'Falaise',role:'escort',wear:3}),
 courlis:f({fr:'Courlis',en:'Courlis',role:'survey',wear:3}),
 tadorne:f({fr:'Tadorne',en:'Tadorne',role:'freight',wear:4,yard:[700,40]}),
 brisant:f({fr:'Brisant',en:'Brisant',role:'escort',wear:3,yard:[1100,160]})
});
export const MIN_HULL=25;
const fresh=(id,at=HOME)=>({id,at,path:null,gone:0,hull:100,dock:0});
export function createFleet(checkpoint=null){
 let ships=Object.keys(FLEET).filter(id=>!FLEET[id].yard).map(id=>fresh(id)),yard=null,charted=[];
 if(checkpoint!==null){if(checkpoint?.version!==1||!Array.isArray(checkpoint.ships))throw Error('Invalid fleet checkpoint');
  const seen=new Set();ships=checkpoint.ships.filter(s=>FLEET[s?.id]&&!seen.has(s.id)&&seen.add(s.id)).map(s=>({...fresh(s.id,s.at),path:Array.isArray(s.path)?s.path.map(p=>[...p]):null,gone:Math.max(0,+s.gone||0),hull:Math.max(1,Math.min(100,+s.hull||100)),dock:Math.max(0,+s.dock||0)}));
  yard=FLEET[checkpoint.yard?.id]?.yard?{id:checkpoint.yard.id,left:Math.max(1,+checkpoint.yard.left||1)}:null;charted=[...(checkpoint.charted??[])];}
 const find=id=>ships.find(s=>s.id===id),total=s=>s.path.reduce((n,p)=>n+p[1],0);
 return {
  get ships(){return ships.map(s=>({...s,...FLEET[s.id],status:s.path?'transit':s.dock>0?'dock':'idle',to:s.path?s.path.at(-1)[0]:null,daysLeft:s.path?Math.max(1,Math.ceil((total(s)-s.gone)/FLEET_SPEED)):Math.ceil(s.dock)}));},
  get yard(){return yard?{...yard}:null;},get charted(){return [...charted];},
  has:id=>Boolean(find(id)),
  // Where a ship is on the table: between two systems while it sails.
  place(id){const s=find(id);if(!s)return null;if(!s.path)return {a:s.at,b:s.at,t:0};let left=s.gone,a=s.at;for(const [to,ly] of s.path){if(left<ly)return {a,b:to,t:left/ly};left-=ly;a=to;}return {a,b:a,t:0};},
  canSend(id,to){const s=find(id);return !s?{ok:false,reason:'none'}:s.path?{ok:false,reason:'sailing'}:s.dock>0?{ok:false,reason:'dock'}:s.at===to?{ok:false,reason:'here'}:s.hull<MIN_HULL&&to!==HOME?{ok:false,reason:'hull'}:{ok:true};},
  send(id,to,legs){const r=this.canSend(id,to);if(!r.ok)return r;if(!legs?.length||legs.at(-1)[0]!==to||legs.some(l=>!(l[1]>0)))throw Error('Invalid route');const s=find(id);s.path=legs.map(l=>[...l]);s.gone=0;return {ok:true,days:Math.max(1,Math.ceil(total(s)/FLEET_SPEED))};},
  canBuild(id){return !FLEET[id]?.yard||find(id)?{ok:false,reason:'none'}:yard?{ok:false,reason:'yard'}:{ok:true,cost:FLEET[id].yard};},
  build(id){const r=this.canBuild(id);if(!r.ok)return r;yard={id,left:YARD_DAYS};return r;},
  // Only a carrier yard may start an early, paid refit. It still takes
  // calendar time. Field intervention cannot bypass the 25% return rule.
  refit(id,hooks){
   const s=find(id);
   if(!s||s.path||s.dock||s.at!==HOME)return {ok:false,reason:'dock'};
   if(s.hull>=100)return {ok:false,reason:'serviceable'};
   const points=100-s.hull;
   if(!hooks.refit(points))return {ok:false,reason:'funds'};
   s.dock=Math.max(1,Math.ceil(points/12));return {ok:true,days:s.dock};
  },
  // A shift of welding by hand is worth a day of the yard; the last day belongs to the yard itself.
  weld(){if(!yard||yard.left<=1)return false;yard.left-=1;return true;},
  // One day for everyone. `hooks.arrive(ship,from,to)` does the work of the port and returns the damage taken there; `hooks.refit(points)` pays the dock.
  day(hooks={}){
   const events=[];
   for(const s of ships){
    if(s.path){s.gone+=FLEET_SPEED;if(s.gone>=total(s)-1e-9){const from=s.at,to=s.path.at(-1)[0];s.hull=Math.max(1,s.hull-FLEET[s.id].wear*s.path.length+(hooks.adjustWear?.(s.id)??0));s.at=to;s.path=null;s.gone=0;const r=hooks.arrive?.({...s,...FLEET[s.id]},from,to)??{};s.hull=Math.max(1,s.hull-(r.damage??0));if(FLEET[s.id].role==='survey'&&!charted.includes(to)){charted.push(to);r.charted=true;}
      events.push({kind:'arrived',id:s.id,to,...r});if(to===HOME&&s.hull<100&&(hooks.refit?.(100-s.hull)??true)){s.dock=Math.max(1,Math.ceil((100-s.hull)/12));}}}
    else if(s.dock>0){s.dock-=1;if(s.dock<=0){s.dock=0;s.hull=100;events.push({kind:'refitted',id:s.id});}}
   }
   if(yard){yard.left-=1;if(yard.left<=0){ships.push(fresh(yard.id));events.push({kind:'launched',id:yard.id});yard=null;}}
   return events;
  },
  checkpoint(){return {version:1,ships:structuredClone(ships),yard:yard?{...yard}:null,charted:[...charted]};}
 };
}
