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
