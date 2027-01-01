// Every face edge is a straight line in integer cube coordinates BEFORE
// normalization. Match the samples on that line, even across a face change.
// A coarser tile fans out to the actual fine vertices instead of dropping a
// vertical skirt. Each shared point ends up with one index and one normal.
function cube(face,u,v,r){
 switch(face){
  case 'px':return [r,v,-u];
  case 'nx':return [-r,v,u];
  case 'py':return [u,r,-v];
  case 'ny':return [u,-r,v];
  case 'pz':return [u,v,r];
  case 'nz':return [-u,v,-r];
 }
 throw Error('Invalid cube face');
}

export function joinPlanetTiles(tiles,n,indices){
 const count=(n+1)**2,lines=new Map();
 const root=new Uint32Array(tiles.length*count);
 for(let i=0;i<root.length;i++)root[i]=i;
 function find(i){
  while(root[i]!==i){root[i]=root[root[i]];i=root[i];}
  return i;
 }
 function edge(a,b,base,stride,inward,res){
  const axis=a[0]!==b[0]?0:a[1]!==b[1]?1:2;
  const key=axis+':'+a[(axis+1)%3]+':'+a[(axis+2)%3];
  let line=lines.get(key);
  if(!line){line={samples:new Map(),edges:[]};lines.set(key,line);}
  const start=a[axis],step=(b[axis]-start)/res;
  for(let k=0;k<=res;k++){
   const x=start+k*step,index=base+k*stride,prev=line.samples.get(x);
   if(prev===undefined)line.samples.set(x,index);
   else root[find(index)]=find(prev);
  }
  line.edges.push({start,step,base,stride,inward,res});
 }
 let used=0,stitches=0;
 function tri(i,j,k){indices[used++]=i;indices[used++]=j;indices[used++]=k;}
 for(let i=0;i<tiles.length;i++){
  const {face,x,y,level}=tiles[i].t,res=tiles[i].n??n,width=res+1;
  if(n%res)throw Error('Non-integral planet grid');
  const base=i*count,r=n*2**24,size=n*2**(25-level),u=x*size-r,v=y*size-r;
  const a=cube(face,u,v,r),b=cube(face,u+size,v,r),c=cube(face,u+size,v+size,r),d=cube(face,u,v+size,r);
  edge(a,b,base,1,width,res);edge(b,c,base+res,width,-1,res);
  edge(c,d,base+width*width-1,-1,-width,res);edge(d,a,base+res*width,-width,1,res);
  for(let row=1;row<res-1;row++)for(let col=1;col<res-1;col++){
   const j=base+row*width+col;
   tri(j,j+1,j+width);tri(j+1,j+width+1,j+width);
  }
 }
 for(const {samples,edges} of lines.values()){
  const xs=Array.from(samples.keys()).sort((a,b)=>a-b);
  for(const {start,step,base,stride,inward,res} of edges){
   const sign=step>0?1:-1;
   let j=xs.indexOf(start);
   for(let k=0;k<res;k++){
    const anchor=base+Math.min(k+1,res-1)*stride+inward;
    if(k>0&&k<res-1)tri(base+k*stride,anchor,anchor-stride);
    const end=start+(k+1)*step;
    while(xs[j]!==end){
     const u=samples.get(xs[j]);j+=sign;
     if(j<0||j>=xs.length)throw Error('Missing planet edge');
     tri(u,samples.get(xs[j]),anchor);
     if(xs[j]!==end)stitches++;
    }
   }
  }
 }
 if(used>indices.length)throw Error('Planet geometry budget exceeded');
 for(let i=0;i<used;i++)indices[i]=find(indices[i]);
 return {used,stitches};
}
