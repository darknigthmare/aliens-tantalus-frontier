// Reverse, unit-cost BFS. Only two frontier rings and the visited pages are kept.
// Distances in a page are offset by one so that zero-filled pages mean "unknown".
// The first discovery of d implies that all cells at distance < d are known.
// That is sufficient for the downhill steps used by both toward and firstWell.
export function distanceField(grid,goal){
 const {w,h,open,blocked,links}=grid;
 const shift=8,sizeMask=(1<<shift)-1;
 const pages=new Array(Math.ceil(open.length/(sizeMask+1)));
 let ring=new Int32Array(64),next=new Int32Array(64),size=0,depth=0,used=0,visited=0,tail=0;
 function page(index){
  used++;return pages[index]=new Int32Array(sizeMask+1);
 }
 function push(c){
  if(tail===next.length){
   const buffer=new Int32Array(next.length*2);
   buffer.set(next);next=buffer;
  }
  next[tail++]=c;
 }
 if(goal>=0&&goal<open.length){
  page(goal>>>shift)[goal&sizeMask]=1;ring[size++]=goal;visited=1;
 }
 function visit(c,value){
  if(open[c]!==1||blocked[c])return;
  const index=c>>>shift,tile=pages[index]??page(index),i=c&sizeMask;
  if(!tile[i]){tile[i]=value;push(c);}
 }
 function expand(){
  const value=depth+2;
  tail=0;
  for(let k=0;k<size;k++){
   const c=ring[k],z=Math.floor(c/w),x=c-z*w,to=links[z]?.[x];
   if(to)visit(to-1,value);
   if(x>0)visit(c-1,value);
   if(x+1<w)visit(c+1,value);
   if(z>0)visit(c-w,value);
   if(z+1<h)visit(c+w,value);
  }
  const swap=ring;ring=next;next=swap;size=tail;visited+=tail;depth++;
 }
 // Read a known lower neighbour without extending the wave.
 function known(c){
  if(c<0||c>=open.length)return -1;
  return (pages[c>>>shift]?.[c&sizeMask]??0)-1;
 }
 function distance(c,limit=Infinity){
  if(c<0||open[c]!==1||blocked[c])return -1;
  const index=c>>>shift,x=c&sizeMask;
  while(size&&depth<limit&&!pages[index]?.[x])expand();
  const d=(pages[index]?.[x]??0)-1;
  return d<=limit?d:-1;
 }
 // Legacy callers may inspect every distance and own the resulting array.
 function all(){
  while(size)expand();
  const result=new Int32Array(open.length).fill(-1);
  for(let index=0;index<pages.length;index++){
   const r=pages[index],off=index<<shift;
   if(r)for(let x=0;x<r.length&&off+x<result.length;x++)result[off+x]=r[x]-1;
  }
  return result;
 }
 return {goal,known,distance,all,stats:()=>({visited,pages:used,depth,bytes:used*(sizeMask+1)*4+ring.byteLength+next.byteLength})};
}
