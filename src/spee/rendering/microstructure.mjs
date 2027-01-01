// A tile describes a physical patch, in metres. Only microstructure is baked.
// Paint, costume colours, insignia, blood, worn edges and light remain in the game.
// Neither buffer contains display colours. Both must be sampled in linear space.
export const FINES=Object.freeze({
 //                              patch m   slope    height m  rough variation  F0 gain  albedo
 machined: {mode:'steel',    size:.126,slope:.19,height:.00016,rough:.18,f0:1,   light:.117},
 painted:  {mode:'coat',     size:.226,slope:.29,height:.00021,rough:.16,f0:1.04,light:.094},
 anodised: {mode:'oxide',    size:.141,slope:.23,height:.00015,rough:.13,f0:.95, light:.08},
 polymer:  {mode:'grip',     size:.106,slope:.32,height:.00037,rough:.15,f0:.92, light:.086},
 rubber:   {mode:'rubber',   size:.154,slope:.43,height:.00042,rough:.14,f0:.79, light:.10},
 webbing:  {mode:'twill',    size:.070,slope:.36,height:.00026,rough:.085,f0:.61,light:.137},
 canvas:   {mode:'weave',    size:.128,slope:.33,height:.00027,rough:.095,f0:.65,light:.14},
 leather:  {mode:'leather',  size:.085,slope:.34,height:.00031,rough:.16,f0:.96, light:.12},
 skin:     {mode:'skin',     size:.047,slope:.157,height:.00008,rough:.115,f0:.92,light:.048},
 resin:    {mode:'resin',    size:.178,slope:.32,height:.00048,rough:.15,f0:1.14,light:.11},
 hull:     {mode:'alloy',    size:.528,slope:.31,height:.00049,rough:.179,f0:1,  light:.105},
 concrete: {mode:'silicate', size:.491,slope:.46,height:.00114,rough:.11,f0:.77, light:.164},
 grit:     {mode:'stone',    size:.64, slope:.59,height:.00252,rough:.15,f0:.82, light:.229}
});
const tau=Math.PI*2,clamp=x=>Math.min(1,Math.max(0,x)),byte=x=>Math.round(clamp(x)*255);
const blend=t=>t*t*(3-2*t);
const mix=(a,b,t)=>a+(b-a)*t;
function generator(seed){
 let x=0x83a5b;
 for(const c of seed)x=Math.imul(x^c.charCodeAt(0),0x01000193);
 return ()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)/4294967296;};
}
function grid(rand,s,n,m=n){
 const a=Float32Array.from({length:n*m},()=>rand()),out=new Float32Array(s*s);
 for(let y=0;y<s;y++){
  const yp=y*m/s,j=Math.floor(yp),j0=j*n,j1=((j+1)%m)*n,t=blend(yp-j);
  for(let x=0;x<s;x++){
   const xp=x*n/s,i=Math.floor(xp),next=(i+1)%n,f=blend(xp-i);
   out[y*s+x]=mix(mix(a[j0+i],a[j0+next],f),mix(a[j1+i],a[j1+next],f),t);
  }
 }
 return out;
}
function toolMarks(s,rand,number){
 const a=new Float32Array(s*s);
 for(let i=0;i<number;i++){
  const px=rand()*s,py=rand()*s,angle=(i%3?rand()-.5:rand()*8)*.49;
  const dx=Math.cos(angle),dy=Math.sin(angle),n=3+rand()**2*.32*s,strength=rand()*.65+.35;
  for(let j=0;j<n;j++){
   const x=px+dx*j,y=py+dy*j,u=Math.floor(x),v=Math.floor(y),k=strength*Math.sin(Math.PI*j/n);
   for(let b=0;b<=1;b++)for(let c=0;c<=1;c++){
    const t=((v+b+s)%s)*s+(u+c+s)%s;
    a[t]=Math.max(a[t],k*(1-Math.abs(x-u-c))*(1-Math.abs(y-v-b)));
   }
  }
 }
 return a;
}
export function bakeMicrostructure(profile,s=256){
 const def=FINES[profile];
 if(!Object.hasOwn(FINES,profile)||![64,128,256,512].includes(s))throw Error('Invalid microstructure');
 const random=generator('spee-v1/'+profile),mode=def.mode;
 const macro=grid(random,s,5),base=grid(random,s,21),fine=grid(random,s,59),grain=grid(random,s,111);
 const bands=grid(random,s,7,93);
 const w=new Float32Array(s*s),polish=new Float32Array(s*s),exposed=new Float32Array(s*s);
 const mark=toolMarks(s,random,mode==='steel'?75:mode==='alloy'?98:mode==='coat'?48:24);
 for(let y=0;y<s;y++)for(let x=0;x<s;x++){
  const i=y*s+x,u=x*tau/s,v=y*tau/s,b=base[i]-.5,h=fine[i]-.5,f=grain[i]-.5,g=macro[i]-.5,t=bands[i]-.5;
  const r=random()-.5,point=mark[i],satin=.8*t+.2*f;
  let height=.5,shine=h*.24+g*.34,bare=0;
  switch(mode){
   case 'steel':
    height+=satin*.34+b*.055+r*.057-point*.34;
    shine+=satin*.46+point*.75;break;
   case 'oxide':
    height+=h*.157+f*.092+r*.044+t*.13-point*.31;
    shine+=point*.62-g*.22;bare=point*.47;break;
   case 'coat':case 'alloy':{
    const pit=clamp((-b*.4-h*.68-g*.3-.211)*6),chip=clamp((point-.12)*2+pit*.5);
    height+=f*.108+h*.213+g*.092+r*.06-chip*.36;
    shine+=chip*.73+g*.22+f*.2;bare=chip*(mode==='coat'?.51:.66);break;
   }
   case 'weave':case 'twill':{
    const a=mode==='twill'?27:38;
    const px=u*a+b*.69,py=v*a+g*.83;
    const path=mode==='twill'?Math.cos(9*(u-v)+h*.4):Math.sin(px)*Math.sin(py);
    height+=.137*(Math.cos(2*px)+Math.cos(2*py))+.138*path+f*.12+h*.12;
    shine+=path*.15+f*.11;break;
   }
   case 'grip':case 'rubber':{
    const pebbles=clamp(.42+h+.61*f+.14*b);
    const cross=mode==='rubber'?Math.abs(Math.sin(u*11+v*11)*Math.sin(u*11-v*11))-.4:0;
    height+=.32*(pebbles-.5)+r*.056+cross*.192-point*.13;shine+=cross*.16+point*.41;break;
   }
   case 'skin':case 'leather':{
    const leather=mode==='leather',pores=clamp((-f*.87-h*.24-.19)*4);
    const wrinkle=Math.exp(-Math.abs(b+.29*h+.12*f)*26);
    height+=h*.152+f*.12+g*.11-pores*.27-wrinkle*(leather?.33:.12);
    shine+=b*.31+g*.12-pores*.55-wrinkle*.4;break;
   }
   case 'resin':{
    const filaments=Math.abs(Math.sin(14*v+3*g+1.53*b+.6*h+Math.sin(4*u)*.85));
    height+=.29*b+g*.16+h*.093+f*.041+(filaments-.5)*.303;
    shine+=filaments*.23-b*.25;break;
   }
   case 'silicate':case 'stone':{
    const speck=clamp((Math.abs(h*.55+f*.76)-.27)*6),pit=clamp((-b-h*.59-.394)*4);
    height+=.38*b+.31*h+.21*f+speck*.111+r*.115-pit*.36;
    shine-=pit*.36-g*.25-speck*.32;break;
   }
  }
  w[i]=clamp(height);polish[i]=shine;exposed[i]=bare;
 }
 // Centred finite differences on the torus. The green axis follows rising V.
 const normal=new Uint8Array(s*s*4),orm=new Uint8Array(s*s*4);
 const get=(x,y)=>w[((y+s)%s)*s+(x+s)%s];
 for(let y=0;y<s;y++)for(let x=0;x<s;x++){
  const i=y*s+x,j=i*4;
  const l=get(x-1,y),r=get(x+1,y),a=get(x,y-1),b=get(x,y+1);
  const local=(l+r+a+b)*.25;
  const wide=(get(x-4,y)+get(x+4,y)+get(x,y-4)+get(x,y+4))*.25;
  const occ=clamp((local-w[i])*.92+(wide-w[i])*.87);
  const scale=s/256*2.7,nx=(l-r)*scale,ny=(a-b)*scale,n=1/Math.hypot(nx,ny,1);
  const polished=polish[i]+(w[i]-local)*.62;
  normal[j]=byte(.5+.5*nx*n);normal[j+1]=byte(.5+.5*ny*n);
  normal[j+2]=byte(w[i]);normal[j+3]=byte(.68+polished*.52-occ*.23);
  orm[j]=byte(1-occ*.91);orm[j+1]=byte(.5-polished*.89+occ*.41+(grain[i]-.5)*.24);
  orm[j+2]=byte(exposed[i]);orm[j+3]=byte(.5+(fine[i]-.5)*.5+(base[i]-.5)*.53+(w[i]-.5)*.6);
 }
 return {profile,size:s,normal,orm};
}
