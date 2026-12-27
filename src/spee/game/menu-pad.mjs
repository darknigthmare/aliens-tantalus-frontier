// V201 — Moving through menus with a gamepad: the next control is the nearest one in the direction pushed. Pure geometry.
// boxes: [{x,y,w,h}] in screen units; from: index of the current one, or -1.
export function nextControl(boxes,from,dx,dy){
 if(!boxes.length)return -1;if(from<0||!boxes[from])return 0;const c=b=>[b.x+b.w/2,b.y+b.h/2],a=boxes[from],[ax,ay]=c(a);let best=-1,bd=Infinity;
 boxes.forEach((b,i)=>{if(i===from)return;const [x,y]=c(b),along=(x-ax)*dx+(y-ay)*dy;if(along<4)return;
  // Distance between edges across the push, so that wide rows count as straight ahead; what is not ahead comes last.
  const gap=dx?Math.max(0,Math.max(a.y,b.y)-Math.min(a.y+a.h,b.y+b.h)):Math.max(0,Math.max(a.x,b.x)-Math.min(a.x+a.w,b.x+b.w)),off=dx?Math.abs(y-ay):Math.abs(x-ax),d=along+gap*3+off*.3+(gap>0?400:0);if(d<bd){bd=d;best=i;}});
 return best<0?from:best;
}
// One step per push, then a steady repeat while the stick or the cross is held.
export function createRepeat({first=.38,next=.13}={}){let key='',wait=0;return (dx,dy,dt)=>{const k=dx||dy?`${dx},${dy}`:'';if(k!==key){key=k;wait=first;return Boolean(k);}if(!k)return false;wait-=dt;if(wait<=0){wait=next;return true;}return false;};}
