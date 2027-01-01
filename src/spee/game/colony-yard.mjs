// V220 — Working Solstice by hand: where everything stands on the ground, what the hand holds, and what each gesture does.
// No drawing here: src/spee/rendering/settlement-view.mjs shows this, tools/spee-preview/colony-mode.mjs gives it words.
import {CITYBUILDER_STRUCTURES_V167,COLONY_KITS,getStructureProfile,GRID_UNIT_M as U} from '../core/citybuilder-catalog.mjs';
import {createNav,colonyMasses,rayDistance} from './site.mjs';
import {ROOMS,HELPERS,ROCKS,MEND_PANELS,flatsOf,landAt,groundWhy,rocksLeft,cellKey,palletsOf} from './settlement.mjs';
import {completePlans} from './facility-plans.mjs';
import {facilityFacts} from './facility-use.mjs';
import {stepInterlocks,assignPosts} from './facility-routines.mjs';
import {FAMILIES,aimedFixture} from './aboard.mjs';
const f=Object.freeze,PI=Math.PI;
export const TOOLS=f(['staff','blade','cutter']),ROOM_H=3,PORTAL=2.2,WALL=.24,YARD=f({x:14.5,z:24}),BERTHS=f(['drone','drone','drone','synth','synth']);
const SIDE=f([[1,0],[-1,0],[0,1],[0,-1]]),KITS=Object.keys(COLONY_KITS),inside=q=>q&&ROOMS[q.k].inside;
export const yardProps=z=>({board:{x:-4.4,z:z+15,yaw:PI},rack:{x:-8.8,z:z+15,yaw:PI},stock:{x:-13,z:z+7.4,yaw:PI/2},press:{x:-13,z:z+12.4,yaw:PI/2},cargo:{x:12.8,z:z+7.4,yaw:-PI/2},berths:BERTHS.map((kind,i)=>({kind,x:12.8,z:z+10.6+i*1.9,yaw:-PI/2}))});
// --- Rooms: what each of the four sides of a cell becomes. ---------------------------------------------------------------------------
export function roomPlan(rooms,structures){
 const at=new Map(rooms.map(q=>[cellKey(q.x,q.z),q])),own=new Set();for(const b of structures){const p=getStructureProfile(b.profileId);for(let i=0;i<p.cellsW;i++)for(let j=0;j<p.cellsD;j++)own.add(cellKey(b.gx+i,b.gz+j));}
 const cells=rooms.filter(inside).map(q=>{
  const sides=SIDE.map(([dx,dz])=>{const k=cellKey(q.x+dx,q.z+dz);return inside(at.get(k))?'open':own.has(k)?'collar':at.has(k)?'shut':'wall';});
  if(q.k==='lock'){let i=sides.indexOf('open');if(i<0)i=sides.indexOf('collar');const free=[i<0?3:i^1,3,0,1,2].find(s=>sides[s]==='wall');if(free!==undefined)sides[free]='door';}
  return {...q,cx:(q.x+.5)*U,cz:(q.z+.5)*U,sides};});
 const by=new Map(cells.map(c=>[cellKey(c.x,c.z),c])),walls=[],doors=[];
 for(const c of cells)c.sides.forEach((s,i)=>{const [dx,dz]=SIDE[i],n=by.get(cellKey(c.x+dx,c.z+dz)),off=U/2-(s==='open'?0:WALL/2),x=c.cx+dx*off,z=c.cz+dz*off,axis=dx?'x':'z';
  if(s==='open'&&(dx<0||dz<0))return;const locked=s==='open'&&(c.k==='lock')!==(n.k==='lock');walls.push({x,z,axis,kind:s==='open'?locked?'gate':'portal':s,cell:c.k});
  if(s==='door'||locked){const l=c.k==='lock'?c:n;doors.push({x,z,axis,width:PORTAL,open:0,lock:cellKey(l.x,l.z),outer:s==='door',cx:l.cx,cz:l.cz});}});
 return {cells,walls,doors,dead:cells.filter(c=>c.k==='lock'&&!c.sides.includes('door')).length,others:rooms.filter(q=>!inside(q)).map(q=>({...q,cx:(q.x+.5)*U,cz:(q.z+.5)*U,turn:Boolean(at.get(cellKey(q.x,q.z+1))?.k===q.k||at.get(cellKey(q.x,q.z-1))?.k===q.k)}))};
}
function roomBoxes(plan){
 const out=[],box=(x0,z0,x1,z1,h,y=0)=>out.push({id:'y'+out.length,min:[Math.min(x0,x1),y,Math.min(z0,z1)],max:[Math.max(x0,x1),h,Math.max(z0,z1)],mat:'building'}),t=WALL/2,h=U/2;
 for(const w of plan.walls){const span=(a,b)=>w.axis==='x'?box(w.x-t,w.z+a,w.x+t,w.z+b,ROOM_H):box(w.x+a,w.z-t,w.x+b,w.z+t,ROOM_H);if(!w.link&&['wall','collar','shut'].includes(w.kind))span(-h,h);else{span(-h,-PORTAL/2);span(PORTAL/2,h);}}
 for(const c of plan.cells){box(c.cx-h,c.cz-h,c.cx+h,c.cz+h,ROOM_H+.2,ROOM_H);if(c.k!=='hall'&&c.k!=='lock')c.sides.forEach((s,i)=>{if(s!=='wall')return;const [dx,dz]=SIDE[i],x=c.cx+dx*1.95,z=c.cz+dz*1.95;box(x-(dx?.42:1.05),z-(dz?.42:1.05),x+(dx?.42:1.05),z+(dz?.42:1.05),c.k==='bunk'||c.k==='store'?2:1);});}
 for(const q of plan.others)if(q.k==='mast')box(q.cx-.9,q.cz-.9,q.cx+.9,q.cz+.9,7);else if(q.turn)box(q.cx-.45,q.cz-h,q.cx+.45,q.cz+h,1.25);else box(q.cx-h,q.cz-.45,q.cx+h,q.cz+.45,1.25);
 return out;
}
// --- Lines: they leave by the foot of the front wall, follow it, then turn up the street of the building they feed. ------------------
const KIND=f(['power','water','air']);
function clip([x0,z0,x1,z1],masks){
 const along=Math.abs(x1-x0)>=Math.abs(z1-z0),a=along?Math.min(x0,x1):Math.min(z0,z1),b=along?Math.max(x0,x1):Math.max(z0,z1),c=along?z0:x0;let parts=[[a,b]];
 for(const [mx0,mz0,mx1,mz1] of masks){const [lo,hi,p,q]=along?[mx0,mx1,mz0,mz1]:[mz0,mz1,mx0,mx1];if(c<=p||c>=q)continue;parts=parts.flatMap(([s,e])=>e<=lo||s>=hi?[[s,e]]:[[s,lo],[hi,e]].filter(([u,v])=>v-u>.05));}
 return parts.filter(([s,e])=>e-s>.05).map(([s,e])=>along?[s,c,e,c]:[c,s,c,e]);
}
export function linePlan(lines,buildings,rooms){
 const by=new Map(buildings.map(b=>[b.id,b])),masks=[...buildings.map(b=>[b.x-b.w/2,b.z-b.d/2,b.x+b.w/2,b.z+b.d/2]),...rooms.map(q=>[q.x*U,q.z*U,(q.x+1)*U,(q.z+1)*U]),...buildings.flatMap(b=>b.thresholds??[])],spots=[];
 const free=(x,z)=>spots.every(p=>Math.hypot(p.x-x,p.z-z)>1.05)&&buildings.every(b=>Math.abs(x-b.x)>1.3||Math.abs(z-(b.z-b.d/2-.4))>1);for(const b of buildings)spots.push(panelAt(b),...(b.accessPoints??[]));
 return lines.map(l=>{const a=by.get(l.a),b=by.get(l.b),k=KIND.indexOf(l.kind);if(!a||!b)return null;const px=q=>q.x-q.w/2+.5+k*.35,front=q=>q.z-q.d/2,lane=q=>front(q)-.35-k*.27;
  const ax=px(a),bx=px(b),la=lane(a),lb=lane(b),runs=[[ax,la,ax,front(a)],[ax,la,bx,la],[bx,la,bx,lb],[bx,lb,bx,front(b)]].filter(r=>Math.abs(r[0]-r[2])+Math.abs(r[1]-r[3])>.05).flatMap(r=>clip(r,masks)),long=runs.map(r=>[Math.abs(r[0]-r[2])+Math.abs(r[1]-r[3]),r]).sort((p,q)=>q[0]-p[0]);
  let v=null;for(const [,r] of long){for(const t of [.5,.36,.64,.22,.78,.1,.9]){const x=r[0]+(r[2]-r[0])*t,z=r[1]+(r[3]-r[1])*t;if(free(x,z)){v={x,z,r,t};break;}}if(v)break;}v??={x:bx,z:lb,r:[bx,lb,bx,lb],t:.5};spots.push(v);
  const r=v.r,len=Math.hypot(r[2]-r[0],r[3]-r[1])||1,s=v.t<.5?1:-1,go=Math.min(1.1,len*Math.max(v.t,1-v.t));return {...l,runs,valve:{x:v.x,z:v.z,yaw:Math.abs(r[2]-r[0])>=Math.abs(r[3]-r[1])?PI:PI/2},leak:{x:v.x+(r[2]-r[0])/len*go*s,z:v.z+(r[3]-r[1])/len*go*s}};}).filter(Boolean);
}
export const panelAt=b=>b.servicePanel??({x:b.x+Math.min(2.7,b.w*.34),z:b.z-b.d/2-.22,yaw:PI});
// --- The hand ------------------------------------------------------------------------------------------------------------------------
export function createYardHand(){return {tool:null,family:0,piece:0,kit:KITS.length-1};}
export function heldPiece(career,hand){
 if(!hand.family){const l=Object.keys(ROOMS),k=l[hand.piece%l.length];return {room:k,name:ROOMS[k],w:1,d:1,count:l.length,kit:null,panels:ROOMS[k].cost};}
 const tier=career.cityView()?.grid.tier??1,l=CITYBUILDER_STRUCTURES_V167.filter(p=>p.category===FAMILIES[hand.family-1]),ok=l.filter(p=>p.tier<=tier),all=ok.length?ok:l,p=all[hand.piece%all.length],kit=KITS[hand.kit];return {profile:p,w:p.cellsW,d:p.cellsD,count:all.length,kit,credits:Math.round(p.costCredits*COLONY_KITS[kit].costMult)};
}
export function turnHand(career,hand,what){if(what==='family'){hand.family=(hand.family+1)%(FAMILIES.length+1);hand.piece=0;}else if(what==='piece')hand.piece=(hand.piece+1)%heldPiece(career,hand).count;else hand.kit=(hand.kit+1)%KITS.length;}
// Where the eyes meet the ground, or the thing standing in the way.
export function aimGround(site,p,reach=16,eye=1.66){
 const y0=(p.y??0)+eye,c=Math.cos(p.pitch??0),d=[Math.sin(p.yaw)*c,Math.sin(p.pitch??0),Math.cos(p.yaw)*c],hit=rayDistance(site,[p.x,y0,p.z],d,reach);
 for(let t=.8;t<=reach;t+=.12){const x=p.x+d[0]*t,z=p.z+d[2]*t;if(t>=hit)return {x:p.x+d[0]*(hit+.35),z:p.z+d[2]*(hit+.35),bx:p.x+d[0]*(hit-.3),bz:p.z+d[2]*(hit-.3),y:y0+d[1]*hit,solid:true};if(y0+d[1]*t<=site.ground(x,z))return {x,z,y:site.ground(x,z),solid:false};}return null;
}
// --- The yard on its ground: one living site that follows the record without being rebuilt. ------------------------------------------
export function openYard(site,career){
 const {minZ}=site.bounds,strip=[-YARD.x,minZ,YARD.x,minZ+YARD.z],props=yardProps(minZ),fixtures=[],still=site.boxes.filter(b=>b.mat==='bound'||b.id==='m577'),spot={id:'spot',kind:'case',act:['spot'],x:0,y:0,z:0,r:3,reach:0,hold:1},locks=new Map();let facilities=new Map();site.navStep=.5;let sig='',nav=null,plan=null,lines=[],version=0,view=null;
 const solid=(id,x,z,w,d,h)=>({id,min:[x-w/2,0,z-d/2],max:[x+w/2,h,z+d/2],mat:'building'});
 const fixed=[solid('board',props.board.x,props.board.z+.1,3.4,.5,2.4),solid('rack',props.rack.x,props.rack.z+.1,2.6,.5,2.2),solid('stock',props.stock.x-.5,props.stock.z,1.7,4.4,1.2),solid('press',props.press.x-.3,props.press.z,1.1,1.5,1.6),solid('cargo',props.cargo.x+.5,props.cargo.z,1.6,2.2,1.5),...props.berths.map((b,i)=>solid('berth'+i,b.x+.45,b.z,1,1.3,1.2))];
 site.land=(x,z)=>landAt(x,z,site.flats);
 const make=()=>{
  const y=career.yard.state,l=[],put=(id,kind,x,yy,z,yaw,r,hold,act,o={})=>l.push({id,kind,x,y:yy,z,yaw,r,hold,act,reach:2.8,...o}),off=(p,s,o)=>({x:p.x+Math.cos(p.yaw)*s+Math.sin(p.yaw)*o,z:p.z-Math.sin(p.yaw)*s+Math.cos(p.yaw)*o});
  ['fair_shares','bonus_rations','enforce_quota'].forEach((k,i)=>{const q=off(props.board,(i-1.5)*.72+.1,.2);put('council:'+k,'lever',q.x,1,q.z,PI,.2,.9,['council',k]);});{const q=off(props.board,1.3,.25);put('bell','lever',q.x,1.35,q.z,PI,.22,1.1,['wait']);}
  TOOLS.forEach((k,i)=>{const q=off(props.rack,(i-1)*.8,.18);put('tool:'+k,'case',q.x,1.25,q.z,PI,.3,.3,['tool',k]);});
  {const q=off(props.stock,-1.2,.35);put('crate','case',q.x,1,q.z,PI/2,.42,.5,['crate']);}{const q=off(props.press,0,.3);put('press','lever',q.x,1.15,q.z,PI/2,.32,1.2,['press']);}{const q=off(props.cargo,0,-.25+.5);put('unload','lever',q.x,1.1,q.z,-PI/2,.36,1.2,['unload']);}
  const n={drone:0,synth:0};props.berths.forEach((b,i)=>{const h=y.helpers.filter(q=>q.kind===b.kind)[n[b.kind]++],q=off(b,0,.1);put('berth:'+i,'case',q.x,1.05,q.z,b.yaw,.34,1.3,h?['service',h.id]:['hire',b.kind],{helper:h??null});});
  for(const b of site.buildings){const p=panelAt(b);if(b.progress>=1)put('panel:'+b.id,'breaker',p.x+Math.sin(p.yaw)*.1,1.18,p.z+Math.cos(p.yaw)*.1,p.yaw,.26,.7,['panel',b.id],{name:b.name});else put('works:'+b.id,'case',b.x,.7,b.z-b.d/2-.3,PI,.6,1.3,['works',b.id],{name:b.name,reach:3.2});}
  for(const [id,f] of facilities){
   const q=f.station;
   const visibleFrom=(a,y)=>{
    const dx=q.x-a.x,dy=q.y-y,dz=q.z-a.z,L=Math.hypot(dx,dy,dz);
    return L>.01&&rayDistance(site,[a.x,y,a.z],[dx/L,dy/L,dz/L],L)>=L-.04;
   };
   put('facility:'+id,'terminal',q.x,q.y,q.z,q.yaw,.34,1.05+f.profile.tier*.12,['facility',id],{visibleFrom,reach:2.55});
  }
  for(const q of lines){put('line:'+q.id,q.kind==='power'?'breaker':'wheel',q.valve.x,.95,q.valve.z,q.valve.yaw,.24,.8,['line',q.id],{line:q});if(y.faults[q.id]!==undefined)put('leak:'+q.id,'case',q.leak.x,.3,q.leak.z,undefined,.3,1.8,['leak',q.id],{line:q});}
  for(const c of plan.cells)if(c.k==='crop')put(`tend:${c.x}:${c.z}`,'case',c.cx,1.1,c.cz,undefined,.7,1.2,['tend',c.x,c.z],{reach:3});
  fixtures.length=0;fixtures.push(...l,spot);
 };
 const yard={site,fixtures,spot,props,strip,get plan(){return plan;},get facilities(){return facilities;},get lines(){return lines;},get version(){return version;},get view(){return view;},
  bind(n,npcs){nav=n;this.npcs=npcs;assignPosts(facilities,nav,npcs,view,props.board);},
  // Called often; does nothing until the record says something new.
  sync(force=false){
   view=career.cityView();const y=career.yard.state,s=JSON.stringify([view.grid.structures.map(b=>[b.instanceId,b.profileId,b.enabled]),Object.values(view.progress).map(p=>Math.floor(p*24)),view.damaged,y.rooms,y.graded.length,y.shut,y.off,y.faults,y.helpers.map(h=>h.id),y.stock,y.shifts]);if(s===sig&&!force)return false;sig=s;version++;
   site.flats=[strip,...flatsOf(view.grid.structures,y)];const m=colonyMasses(view.grid,view.progress);site.buildings.length=0;site.buildings.push(...m.buildings);plan=roomPlan(y.rooms,view.grid.structures);
   facilities=completePlans(m.buildings,plan);
   const works=[...facilities.values()];
   site.rocks=rocksLeft(site.flats).filter(q=>q.x>site.bounds.minX&&q.x<site.bounds.maxX&&q.z>site.bounds.minZ&&q.z<site.bounds.maxZ);
   site.lamps.length=0;site.lamps.push(...m.lamps.filter(l=>!m.buildings.some(b=>b.accessPoints?.some(q=>Math.hypot(q.x-l.x,q.z-l.z)<1.55))&&!y.rooms.some(q=>inside(q)&&l.x>q.x*U-.3&&l.x<(q.x+1)*U+.3&&l.z>q.z*U-.3&&l.z<(q.z+1)*U+.3)).map(l=>({...l,y:l.y+site.land(l.x,l.z),bare:true})));
   lines=linePlan(view.yard.lines,m.buildings.filter(b=>b.progress>=1),y.rooms.filter(inside));
   site.boxes.length=0;site.boxes.push(...still,...fixed,...m.boxes.filter(q=>!facilities.get(q.id)?.profile.fpsInterior),...works.flatMap(f=>f.boxes),...roomBoxes(plan),...site.rocks.map(q=>({id:q.id,min:[q.x-q.r*.72,-1,q.z-q.r*.72],max:[q.x+q.r*.72,q.r*.9+site.land(q.x,q.z),q.z+q.r*.72],mat:'building'})));
   const was=new Map(site.doors.map(d=>[d.x+','+d.z,d.open]));site.doors.length=0;site.doors.push(...[...plan.doors,...works.flatMap(f=>f.doors)].map(d=>({...d,open:was.get(d.x+','+d.z)??0})));
   if(nav){nav.open.set(createNav(site).open);for(const p of this.npcs??[])if(p.job||/^s\d+$/.test(p.id)){if(!nav.free(nav.cell(p.x,p.z))){const c=nav.snap(p.x,p.z);if(c>=0){const q=nav.center(c);Object.assign(p,{x:q.x,z:q.z,goal:null});p.home={...q};}}else p.field=null,p.goal=null;}}
   assignPosts(facilities,nav,this.npcs??[],view,props.board);make();return true;
  },
  // Two doors, one air: the second only moves once the first has shut and the pumps have run.
  step(dt,p){stepInterlocks(site.doors,locks,dt,p,this.npcs);},
  pumping:()=>[...locks.values()].some(q=>q.local&&q.busy&&q.in),
  // The free end of the look: with a tool in hand, the ground itself answers.
  aim(p,hand){spot.reach=0;if(!TOOLS.includes(hand.tool)||aimedFixture(fixtures,p))return;const g=aimGround(site,p,hand.tool==='staff'?16:9);if(!g)return;let x=Math.floor(g.x/U),z=Math.floor(g.z/U);if(g.solid&&hand.tool==='cutter'&&!what(x,z)){x=Math.floor(g.bx/U);z=Math.floor(g.bz/U);}
   Object.assign(spot,{x:g.solid?g.bx:g.x,y:g.solid?Math.max(.1,g.y):g.y+.02,z:g.solid?g.bz:g.z,cx:x,cz:z,id:`spot:${x}:${z}`,reach:20,hold:{staff:1.1,blade:1.6,cutter:2.2}[hand.tool]});}
 };
 const what=(x,z)=>{const y=career.yard.state,r=y.rooms.find(q=>q.x===x&&q.z===z);if(r)return {room:r};const b=view.grid.structures.find(b=>{const p=getStructureProfile(b.profileId);return x>=b.gx&&x<b.gx+p.cellsW&&z>=b.gz&&z<b.gz+p.cellsD;});return b?{building:b}:null;};
 yard.what=what;yard.sync(true);return yard;
}
// --- What each thing says before it is touched, and what it does. --------------------------------------------------------------------
const on=(p,x,z,w,d,m)=>p.x>x*U-m&&p.x<(x+w)*U+m&&p.z>z*U-m&&p.z<(z+d)*U+m;
export function yardFacts(career,yard,hand,fx,p){
 const v=yard.view,y=career.yard.state,[act,id]=fx.act,say=(state,why,o={})=>({state,why:why??null,can:!why,...o}),free=!hand.tool;
 switch(act){
  case'facility':return facilityFacts(career,id,v);
  case'council':{const l=career.colonyLife();return say(id,l.canMeet?null:'met',{life:l});}
  case'wait':return say('wait',null);
  case'tool':return hand.tool===id?say('back'):say('take',free?null:hand.tool==='crate'?'hands':'swap');
  case'crate':{const open=v.grid.structures.some(b=>v.progress[b.instanceId]<1&&career.yard.pallets(b.instanceId)?.left);return hand.tool==='crate'?say('back'):say('take',!free?'hands':open?null:'nosite');}
  case'press':return say('press',y.stock.metal<2?'stock':y.stock.panel>=v.yard.space?'space':null);
  case'unload':{const c=career.state.cargo??{},here=career.state.location==='OR-41';return say('unload',!here?'far':(c.alloy??0)+(c.ore??0)+(c.food??0)>0?null:'hold');}
  case'hire':{const h=HELPERS[id],[k,n]=Object.entries(h.stock)[0];return say('hire',career.state.wallet.credits<h.credits?'funds':y.stock[k]<n?'stock':null,{helper:h,good:k,units:n});}
  case'service':{const h=y.helpers.find(q=>q.id===id);return h?say('service',h.wear<5?'sound':y.stock.metal<1?'stock':null,{wear:h.wear,helper:HELPERS[h.kind]}):say('gone','sound');}
  case'panel':{const hurt=v.damaged.includes(id),b=v.grid.structures.find(q=>q.instanceId===id),lone=v.yard.lone[id];return hurt?say('mend',y.stock.panel<MEND_PANELS?'stock':null,{building:b}):say(y.off.includes(id)?'off':lone?'starved':'on',null,{building:b,lone});}
  case'works':{const b=v.grid.structures.find(q=>q.instanceId===id),q=career.yard.pallets(id);if(!q)return say('done','full',{building:b});return hand.tool==='crate'?say('drop',q.left?null:'full',{building:b,...q}):say('bolt',q.loose?null:'pallet',{building:b,...q});}
  case'line':{const s=career.yard.lineState(id);return say(s,null,{line:fx.line});}
  case'leak':{const s=career.yard.lineState(id);return say(s,s==='mend'?null:'live',{line:fx.line});}
  case'tend':return say('tend',(y.tended[cellKey(id,fx.act[2])]??-1)>=Math.floor(career.state.day)?'tended':y.stock.food>=v.yard.space?'space':null);
  case'spot':{const {cx,cz}=fx;
   if(hand.tool==='blade'){if(yard.what(cx,cz))return say('level','clash',{gx:cx,gz:cz,w:1,d:1});const k=groundWhy(1,1,cx,cz,yard.site.flats);let h=0;for(let i=0;i<5;i++)for(let j=0;j<5;j++)h=Math.max(h,yard.site.land((cx+i/4)*U,(cz+j/4)*U));return say('level',k==='rock'?'rock':Math.abs(cx)>30||Math.abs(cz)>30?'bounds':h<.04?'flat':null,{gx:cx,gz:cz,w:1,d:1});}
   if(hand.tool==='cutter'){const q=yard.what(cx,cz);if(!q)return say('bare','bare',{gx:cx,gz:cz,w:1,d:1});if(q.room){const k=ROOMS[q.room.k],mine=q.room.k==='lock'&&yard.plan.cells.some(c=>on(p,c.x,c.z,1,1,0));return say('raze',mine?'within':null,{room:q.room,name:k,back:Math.ceil(k.cost/2),gx:cx,gz:cz,w:1,d:1});}const o=getStructureProfile(q.building.profileId),pr=v.progress[q.building.instanceId];return say('raze',on(p,q.building.gx,q.building.gz,o.cellsW,o.cellsD,0)?'within':null,{building:q.building,gx:q.building.gx,gz:q.building.gz,w:o.cellsW,d:o.cellsD,back:pr<1?0:o.tier+1,credits:Math.round(o.costCredits*(pr<1?.8:.35))});}
   const q=heldPiece(career,hand),gx=cx-Math.floor(q.w/2),gz=cz-Math.floor(q.d/2),[ax,az,bx,bz]=yard.strip,way=gx*U<bx&&(gx+q.w)*U>ax&&gz*U<bz&&(gz+q.d)*U>az;let why=career.yard.why(q.w,q.d,gx,gz);
   if(gx<-30||gz<-30||gx+q.w>31||gz+q.d>31)why='bounds';else if(way)why='way';else if(!why&&on(p,gx,gz,q.w,q.d,.5))why='me';else if(!why&&q.profile&&q.profile.tier>v.grid.tier)why='tier';else if(!why&&(q.room?y.stock.panel<q.panels:career.state.wallet.credits<q.credits))why=q.room?'stock':'funds';
   if(!why){const own=q.room?v.grid.structures:[...v.grid.structures,{profileId:q.profile.id,gx,gz}];if(roomPlan(q.room?[...y.rooms,{x:gx,z:gz,k:q.room}]:y.rooms,own).dead>yard.plan.dead)why='noexit';}
   return say('site',why,{piece:q,gx,gz,w:q.w,d:q.d});}
 }return say('none','bare');
}
export function yardWork(career,yard,hand,fx,p){
 const [act,id]=fx.act;
 if(act==='facility'&&aimedFixture(yard.fixtures,p)!==fx)return {ok:false,reason:'reach'};
 const q=yardFacts(career,yard,hand,fx,p);if(!q.can)return {ok:false,reason:q.why};const y=career.yard,done=(r,did,o={})=>r.ok?{...r,did,facts:q,...o}:r;
 switch(act){
  case'facility':return done(career.workFacility(id),'operated');
  case'council':return done(career.council(id),'council');
  case'wait':return {ok:true,did:'wait'};
  case'tool':hand.tool=hand.tool===id?null:id;return {ok:true,did:hand.tool?'taken':'stowed'};
  case'crate':hand.tool=hand.tool==='crate'?null:'crate';return {ok:true,did:hand.tool?'lifted':'stowed'};
  case'press':return done(y.press(),'pressed');case'unload':return done(y.unload(),'unloaded');case'hire':return done(y.hire(id),'hired');case'service':return done(y.service(id),'serviced');
  case'panel':return q.state==='mend'?done(y.mend(id),'mended'):done(y.breaker(id),'switched');
  case'works':if(q.state==='drop'){const r=y.drop(id);if(r.ok)hand.tool=null;return done(r,'dropped');}return done(y.bolt(id),'bolted');
  case'line':return done(y.turnLine(id),'turned');case'leak':return done(y.patch(id),'patched');case'tend':return done(y.tend(id,fx.act[2]),'tended');
  case'spot':if(q.state==='level')return done(y.level(q.gx,q.gz),'levelled');if(q.state==='raze')return done(q.room?y.strip(q.gx,q.gz):career.demolish(q.building.instanceId),'razed');return done(q.piece.room?y.lay(q.piece.room,q.gx,q.gz):career.build(q.piece.profile.id,q.piece.kit,q.gx,q.gz),'placed');
 }return {ok:false,reason:'bare'};
}
export {ROCKS,palletsOf};
