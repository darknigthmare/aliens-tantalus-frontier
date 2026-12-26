// Local axis-aligned collision prototype; metres, Y up.
export function box(id,min,max){if(typeof id!=='string'||!id||![min,max].every(v=>Array.isArray(v)&&v.length===3&&v.every(Number.isFinite))||!min.every((v,i)=>v<max[i]))throw Error('Invalid box');return {id,min:[...min],max:[...max]};}
export function moveBody(position,delta,obstacles,{radius=.32,height=1.8}={}){
 if(![position,delta].every(v=>Array.isArray(v)&&v.length===3&&v.every(Number.isFinite))||!Number.isFinite(radius)||radius<=0||!Number.isFinite(height)||height<2*radius)throw Error('Invalid body');
 const EPS=1e-9;
 const p=[...position],lo=[-radius,0,-radius],hi=[radius,height,radius],blocked=[false,false,false];
 for(const axis of [0,2,1]){
 let d=delta[axis];if(!d)continue;
 for(const b of obstacles){
 if(![0,1,2].filter(i=>i!==axis).every(i=>p[i]+hi[i]>b.min[i]&&p[i]+lo[i]<b.max[i]))continue;
 if(d>0&&p[axis]+hi[axis]<=b.min[axis]+EPS)d=Math.min(d,Math.max(0,b.min[axis]-p[axis]-hi[axis]));
 if(d<0&&p[axis]+lo[axis]>=b.max[axis]-EPS)d=Math.max(d,Math.min(0,b.max[axis]-p[axis]-lo[axis]));
 }
 blocked[axis]=d!==delta[axis];p[axis]+=d;
 }
 return {position:p,blocked,grounded:delta[1]<0&&blocked[1]};
}
export function createTrainingDeck(doorOpen=false){
 const obstacles=[box('floor',[-6,-.5,-12],[6,0,12]),box('ceiling',[-6,3,-12],[6,3.5,12]),box('left',[-6,0,-12],[-5.7,3,12]),box('right',[5.7,0,-12],[6,3,12]),box('aft',[-6,0,-12],[6,3,-11.7]),box('fore',[-6,0,11.7],[6,3,12]),box('bulkhead-left',[-5.7,0,-.15],[-1,3,.15]),box('bulkhead-right',[1,0,-.15],[5.7,3,.15])];
 if(!doorOpen)obstacles.push(box('door',[-1,0,-.15],[1,3,.15]));
 return {id:'original-uscm-training-deck',spawn:[0,0,-5],obstacles};
}

// Original experimental colony annex: shared geometry for collision and rendering.
export function createColonyDeck(doorOpen=false){
 const deck=createTrainingDeck(doorOpen);
 return {...deck,id:'original-uscm-colony-annex',obstacles:[...deck.obstacles,
  box('maintenance-low-roof',[2,.8,2],[5.7,3,5]),
  box('maintenance-divider',[1.7,0,2],[2,3,5]),
  box('service-cabinet',[-5.7,0,4],[-4.5,2,5.2])
 ]};
}

// Original 6-sector Silent Colony layout (V163): loop connectivity + prone maintenance ducts.
export function createSilentColonySixSectorDeck(openPortals={}){
 const open=id=>Boolean(openPortals[id]);
 const obstacles=[
  box('floor',[-12,-.5,-18],[12,0,18]),box('ceiling',[-12,3,-18],[12,3.5,18]),
  box('wall-west',[-12,0,-18],[-11.7,3,18]),box('wall-east',[11.7,0,-18],[12,3,18]),
  box('wall-south',[-12,0,-18],[12,3,-17.7]),box('wall-north',[-12,0,17.7],[12,3,18]),
  // S1 (z -18..-10) separated from S2/S3 (z -10..0); portal at x=-6..-4, prone duct at x=-11..-9.5
  box('wall-s1-w',[-11.7,0,-10.15],[-11,3,-9.85]),
  box('duct-s1-s4-roof',[-11,.8,-10.15],[-9.5,3,0.15]),
  box('duct-s1-s4-wall',[-9.5,0,-9.85],[-9.2,3,-0.15]),
  box('wall-s1-mid',[-9.5,0,-10.15],[-6,3,-9.85]),
  box('wall-s1-e',[-4,0,-10.15],[11.7,3,-9.85]),
  // Spine x=0 splitting S2/S3 (z -10..0) and S4/S5 (z 0..10); doors at z=-6..-4 and z=4..6
  box('spine-1',[-.15,0,-9.85],[.15,3,-6]),
  box('spine-2',[-.15,0,-4],[.15,3,4]),
  box('spine-3',[-.15,0,6],[.15,3,9.85]),
  // Cross wall z=0 separating S2/S3 from S4/S5; doors at x=-6..-4 (S2-S4) and x=4..6 (S3-S5)
  box('cross-w',[-9.5,0,-.15],[-6,3,.15]),
  box('cross-mid',[-4,0,-.15],[4,3,.15]),
  box('cross-e',[6,0,-.15],[11.7,3,.15]),
  // Extraction wall z=10 separating S4/S5 from S6 (z 10..18); doors at x=-6..-4 and x=4..6
  box('ext-w',[-11.7,0,9.85],[-6,3,10.15]),
  box('ext-mid',[-4,0,9.85],[4,3,10.15]),
  box('ext-e',[6,0,9.85],[11.7,3,10.15])
 ];
 const doors=[
  ['airlock-north',[-6,0,-10.15],[-4,3,-9.85]],
  ['admin-habitat',[-.15,0,-6],[.15,3,-4]],
  ['admin-service',[-6,0,-.15],[-4,3,.15]],
  ['habitat-research',[4,0,-.15],[6,3,.15]],
  ['service-research',[-.15,0,4],[.15,3,6]],
  ['extract-west',[-6,0,9.85],[-4,3,10.15]],
  ['extract-east',[4,0,9.85],[6,3,10.15]]
 ];
 for(const [id,min,max] of doors)if(!open(id))obstacles.push(box('door:'+id,min,max));
 const sectors=[
  {id:'S1',name:'Arrivée',circuit:'a',bounds:{minX:-11.7,maxX:11.7,minZ:-17.7,maxZ:-10}},
  {id:'S2',name:'Accueil',circuit:'a',bounds:{minX:-11.7,maxX:0,minZ:-10,maxZ:0}},
  {id:'S3',name:'Habitat',circuit:'b',bounds:{minX:0,maxX:11.7,minZ:-10,maxZ:0}},
  {id:'S4',name:'Services',circuit:'b',bounds:{minX:-11.7,maxX:0,minZ:0,maxZ:10}},
  {id:'S5',name:'Recherche',circuit:'c',bounds:{minX:0,maxX:11.7,minZ:0,maxZ:10}},
  {id:'S6',name:'Extraction',circuit:'c',bounds:{minX:-11.7,maxX:11.7,minZ:10,maxZ:17.7}}
 ];
 return {id:'original-uscm-silent-colony-v163',spawn:[-5,0,-14],sectors,obstacles};
}

