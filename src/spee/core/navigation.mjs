// Bounded deterministic A* on a local 2D navigation grid.
export function findPath(grid,start,goal,{maxVisits=16384}={}){
 const h=grid.length,w=grid[0]?.length;if(!h||!w||h*w>262144||!grid.every(r=>r.length===w)||!Number.isInteger(maxVisits)||maxVisits<1)throw Error('Invalid grid');
 const valid=p=>Array.isArray(p)&&p.length===2&&p.every(Number.isInteger)&&p[0]>=0&&p[0]<w&&p[1]>=0&&p[1]<h&&!grid[p[1]][p[0]];
 if(!valid(start)||!valid(goal))return null;
 const key=p=>p[1]*w+p[0],heur=p=>Math.abs(p[0]-goal[0])+Math.abs(p[1]-goal[1]);
 const open=[{p:start,g:0,f:heur(start)}],cost=new Map([[key(start),0]]),parent=new Map(),closed=new Set();let visits=0;
 while(open.length&&visits<maxVisits){open.sort((a,b)=>a.f-b.f||a.g-b.g||key(a.p)-key(b.p));const n=open.shift(),k=key(n.p);if(closed.has(k))continue;closed.add(k);visits++;
 if(k===key(goal)){const path=[];let p=k;while(p!==undefined){path.push([p%w,Math.floor(p/w)]);p=parent.get(p);}return path.reverse();}
 for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const p=[n.p[0]+dx,n.p[1]+dy];if(!valid(p))continue;const q=key(p),g=n.g+1;if(g>=(cost.get(q)??Infinity))continue;cost.set(q,g);parent.set(q,k);open.push({p,g,f:g+heur(p)});}
 }return null;
}
export function followPath(position,path,dt,speed=3){
 if(!Array.isArray(position)||position.length!==2||!position.every(Number.isFinite)||!Array.isArray(path)||!path.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite))||!Number.isFinite(dt)||dt<0||dt>1||!Number.isFinite(speed)||speed<0)throw Error('Invalid movement');
 let p=[...position],remaining=speed*dt,index=0;while(index<path.length){const target=path[index],dx=target[0]-p[0],dy=target[1]-p[1],d=Math.hypot(dx,dy);if(d<=remaining){p=[...target];remaining-=d;index++;}else{p=[p[0]+dx/d*remaining,p[1]+dy/d*remaining];break;}}return {position:p,path:path.slice(index),arrived:index===path.length};
}
export function orderDestination(order,leader,slot=[0,0,0]){if(order.type==='hold'||order.type==='evacuate')return null;if(order.type==='move')return [order.target[0],order.target[2]];if(['follow','regroup'].includes(order.type))return [leader[0]+slot[0],leader[2]+slot[2]];throw Error('Unknown order');}
