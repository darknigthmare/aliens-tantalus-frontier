// V219 — The war table of deck A: eleven worlds in relief, the squadrons where they are, four pieces on the rim to be laid by hand.
// Pure rules: where each thing stands, what a hand does to it, and why not.
import {WORLDS} from './catalog.mjs';
import {ORDER_PIECES,CONTESTED} from './front.mjs';
import {FITTED} from './aboard-plan.mjs';
const f=Object.freeze,table=()=>FITTED.A.find(q=>q.kind==='wartable'),news=()=>FITTED.A.find(q=>q.kind==='warnews');
export const WAR_TOP=.955,WAR_ACTS=f(['front','piece','warnews']);
// The map of the March, laid flat: east to the right for whoever stands at the rim.
export const frontAt=id=>{const w=WORLDS[id],t=table();return {x:t.x-(w.x/15.4-.5)*2.42,y:WAR_TOP+.07,z:t.z-.12+(w.y-1.1)/3.3*.66};};
export const pieceAt=k=>{const t=table();return {x:t.x+(1.5-ORDER_PIECES.indexOf(k))*.44,y:WAR_TOP+.06,z:t.z-.98};};
const deskOf=desk=>desk.war??=({hand:null,page:0,eye:null});
export const warHand=desk=>desk?deskOf(desk).hand:null;
export function warFixtures(career,desk){
 const l=Object.keys(WORLDS).map(id=>({id:'front:'+id,kind:'front',...frontAt(id),r:.13,hold:.9,act:['front',id],reach:3.6,desk,career}));
 for(const k of ORDER_PIECES)l.push({id:'piece:'+k,kind:'piece',...pieceAt(k),r:.12,hold:0,act:['piece',k],reach:2.6,desk});
 const n=news();l.push({id:'warnews:page',kind:'button',x:n.x+.2*Math.sin(n.yaw),y:.62,z:n.z+.2*Math.cos(n.yaw),yaw:n.yaw,r:.15,hold:0,act:['warnews'],desk});return l;
}
// The order waiting on a world, the most pressing first: people, then the line, then the cargo.
export const orderOn=(career,id)=>['evac','hold','relieve','retake','run'].map(t=>career.missions().find(e=>e.mission.kind==='front'&&e.mission.worldId===id&&e.mission.front.type===t)?.mission).find(Boolean)??null;
export function warFacts(career,fx){
 const [what,id]=fx.act,w=deskOf(fx.desk);
 if(!career.frontOpen())return {state:'early',can:false,why:'wr_early'};
 if(what==='warnews')return {state:'turn',can:career.front.news.length>1,page:w.page};
 if(what==='piece')return {state:w.hand===id?'held':'rim',can:true};
 const world=career.front.worlds[id],base={world,id,free:CONTESTED.includes(id)};
 if(w.hand){const q=career.frontQuote(w.hand,id);return {...base,state:'lay',piece:w.hand,quote:q,can:q.ok,why:q.ok?null:'wr_no_'+q.reason};}
 const m=orderOn(career,id);return m?{...base,state:career.state.active===m.id?'taken':'order',mission:m,can:career.state.active!==m.id}:{...base,state:'look',can:false};
}
export function workWar(career,fx){
 const q=warFacts(career,fx),[what,id]=fx.act,w=deskOf(fx.desk);if(!q.can)return {ok:false,reason:q.why??q.state};
 if(what==='warnews'){w.page=(w.page+1)%Math.min(8,career.front.news.length);return {ok:true,did:'plate'};}
 if(what==='piece'){w.hand=w.hand===id?null:id;return {ok:true,did:w.hand?'taken':'stowed',war:w.hand?'hand':'back'};}
 if(q.state==='lay'){const r=career.frontOrder(w.hand,id);if(r.ok)w.hand=null;return {...r,did:'stowed',war:q.piece};}
 return {...career.accept(q.mission.id),did:'order',mission:q.mission};
}
