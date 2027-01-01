// Fixed lamps live in the room coordinate system. A second camera, a mirror
// or a visor can therefore reuse the same conservative 3D cells. No camera
// list is sorted on the GPU. Each occupied cell owns a short chain of triples.
export const LAMP_RANGE=17,GRID_STEP=5,ATLAS_WIDTH=128;
export const MAX_LAMPS=64,MAX_GROUPS=6;
const MAX_IN_CELL=3*MAX_GROUPS;
const pad=.06,extent=LAMP_RANGE+pad;
const separation=(lo,x)=>Math.max(0,lo-x,x-lo-GRID_STEP);
const position=l=>[l.x,l.y-.35,l.z];
const bin=(x,low)=>Math.floor((x-low)/GRID_STEP);

export function buildLampCells(lamps,maxHeight=512){
 if(!lamps?.length||lamps.length>MAX_LAMPS)return {reason:'count'};
 const coords=lamps.map(position),limit=Math.min(512,maxHeight)*ATLAS_WIDTH;
 if(!Number.isFinite(limit)||!coords.every(p=>p.every(Number.isFinite)))return {reason:'bounds'};
 const min=[],dims=[];
 for(let k=0;k<3;k++){
  const values=coords.map(p=>p[k]),low=Math.min(...values)-extent;
  min.push(low);dims.push(1+bin(Math.max(...values)+extent,low));
 }
 const [nx,ny,nz]=dims,[ox,oy,oz]=min,cells=nx*ny*nz;
 if(cells+ATLAS_WIDTH>limit)return {reason:'footprint'};
 const count=new Uint8Array(cells),slots=new Uint8Array(cells*MAX_IN_CELL);
 let occupied=0,peak=0,total=0,tail=ATLAS_WIDTH+cells;
 for(let i=0;i<coords.length;i++){
  const [x,y,z]=coords[i];
  for(let k=Math.max(0,bin(z-extent,oz));k<=Math.min(nz-1,bin(z+extent,oz));k++){
   const rz=separation(oz+GRID_STEP*k,z);
   for(let j=Math.max(0,bin(y-extent,oy));j<=Math.min(ny-1,bin(y+extent,oy));j++){
    const ry=separation(oy+GRID_STEP*j,y),r2=rz*rz+ry*ry;
    if(r2>extent*extent)continue;
    for(let n=Math.max(0,bin(x-extent,ox));n<=Math.min(nx-1,bin(x+extent,ox));n++){
     const rx=separation(ox+GRID_STEP*n,x);
     if(r2+rx*rx>extent*extent)continue;
     const c=n+nx*(j+ny*k),size=count[c];
     // No hard truncation. An unsupported layout keeps the original pool.
     if(size===MAX_IN_CELL)return {reason:'density'};
     if(!size)occupied++;else if(!(size%3))tail++;
     slots[c*MAX_IN_CELL+size]=i+1;peak=Math.max(peak,++count[c]);total++;
    }
   }
  }
 }
 if(tail>limit)return {reason:'footprint'};
 const height=Math.ceil(tail/ATLAS_WIDTH),data=new Float32Array(4*ATLAS_WIDTH*height);
 // Row zero stores stable xyz per source, with zero reserved as sentinel.
 // Every cell has a direct 1-texel head. Extra links use exact float integers.
 coords.forEach((v,i)=>data.set(v,4*(i+1)));
 let next=ATLAS_WIDTH+cells;
 for(let c=0;c<cells;c++){
  let packet=ATLAS_WIDTH+c;
  for(let j=0;j<count[c];j++){
   const slot=j%3;
   if(!slot&&j){data[4*packet+3]=next;packet=next++;}
   data[4*packet+slot]=slots[MAX_IN_CELL*c+j];
  }
 }
 return {min,dims,cells,peak,occupied,total,data,width:ATLAS_WIDTH,height,bytes:data.byteLength};
}

// CPU readback of the packed topology, for validation without WebGL.
export function lampIndices(grid,{x,y,z}){
 if(!grid?.data)return [];
 const [nx,ny,nz]=grid.dims,i=bin(x,grid.min[0]),j=bin(y,grid.min[1]),k=bin(z,grid.min[2]);
 if(i<0||j<0||k<0||i>=nx||j>=ny||k>=nz)return [];
 const out=[];
 let p=ATLAS_WIDTH+i+nx*(j+ny*k);
 for(let g=0;g<MAX_GROUPS&&p;g++){
  for(let a=0;a<3;a++){
   const value=grid.data[p*4+a];if(!value)return out;
   out.push(value-1);
  }
  p=grid.data[p*4+3];
 }
 return out;
}
