// A tileable 3D field, generated once per sky. Red holds the weather shape, green the smaller cloud cells.
export function weatherVolume(size=48){
 if(size<12||size>96||!Number.isInteger(size))throw Error('Invalid weather grid');
 const data=new Uint8Array(size**3*2);
 let seed=2179;
 const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 function add(n,coarse,fine){
  const n2=n*n;
  const lattice=Float32Array.from({length:n*n2},random);
  const a=new Int32Array(size),b=new Int32Array(size),f=new Float32Array(size);
  for(let i=0;i<size;i++){
   const k=i*n/size;
   a[i]=Math.floor(k);b[i]=(a[i]+1)%n;
   const t=k-a[i];f[i]=t*t*(3-2*t);
  }
  let o=0;
  for(let z=0;z<size;z++)for(let y=0;y<size;y++){
   const za=a[z]*n2,zb=b[z]*n2,ya=a[y]*n,yb=b[y]*n;
   const i0=za+ya,i1=za+yb,i2=zb+ya,i3=zb+yb;
   for(let x=0;x<size;x++){
    const u=a[x],v=b[x],s=f[x],t=f[y];
    const q0=lattice[i0+u]*(1-s)+lattice[i0+v]*s;
    const q1=lattice[i1+u]*(1-s)+lattice[i1+v]*s;
    const q2=lattice[i2+u]*(1-s)+lattice[i2+v]*s;
    const q3=lattice[i3+u]*(1-s)+lattice[i3+v]*s;
    const value=(q0*(1-t)+q1*t)*(1-f[z])+(q2*(1-t)+q3*t)*f[z];
    data[o++]+=Math.round(coarse*value);data[o++]+=Math.round(fine*value);
   }
  }
 }
 add(4,153,0);add(8,66,39);add(16,26,125);add(Math.floor(size*.72),10,91);
 return data;
}
export function makeSkyNoise(T,size){
 const t=new T.Data3DTexture(weatherVolume(size),size,size,size);
 t.name='volumetric-cloud-cells';t.format=T.RGFormat;t.type=T.UnsignedByteType;
 t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;
 t.wrapS=t.wrapT=t.wrapR=T.RepeatWrapping;t.unpackAlignment=1;t.needsUpdate=true;
 return t;
}
