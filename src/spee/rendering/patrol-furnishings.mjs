// Furniture dimensions come from the same footprint the walker collides with.
// The geometry is batched per deck by the caller.
const PI=Math.PI;
export function furnish(api,f){
 const {box:B,tube:C,M}=api,{x,z,w,l,kind:k}=f;
 const a=f.a??1;
 const b=(m,sx,sy,sz,px=0,py=0,pz=0,rx=0,ry=0,rz=0)=>B(m,sx,sy,sz,x+px,py,z+pz,rx,ry,rz);
 const c=(m,r,h,px,py,pz,rx=0,rz=0)=>C(m,r,h,x+px,py,z+pz,rx,0,rz);
 const rack=(height=1.98)=>{
  b(M.edge,w,height,l,0,height*.5,0);
  for(const d of [-1,1])b(M.dark,.07,height+.03,l+.025,d*(w*.5-.045),height*.5,0);
 };
 switch(k){
  case 'uprightPod':case 'aftStores':{
   const pod=k==='uprightPod';
   b(M.dark,w,2.184,l,0,1.092);
   b(pod?M.white:M.edge,w-.1,2.07,l-.056,0,1.11,.085);
   b(pod?M.glass:M.panel,w-.24,1.738,l-.084,0,1.115,.141);
   for(const a of [-1,1]){
    b(M.dark,.062,1.865,.052,a*.389,1.13,.221);
    b(M.lamp,.037,1.46,.062,a*.389,1.125,.23);
   }
   for(const y of [.44,1.31,1.882])b(M.white,.822,.078,.073,0,y,.247);
   if(pod){
    b(M.red,.258,.081,.047,0,.794,.269);
    b(M.red,.081,.258,.047,0,.794,.27);
   }
   return;
  }
  case 'watchbank':{
   const a=f.side;
   b(M.dark,w,.85,l,0,.433);b(M.edge,w,.134,l,0,.89);
   b(M.panel,w*.68,.87,l,a*w*.12,1.38);
   for(const d of [-1,1])b(M.white,.067,1.95,.086,-a*w*.22,.975,d*l*.482);
   for(let j=0;j<4;j++){
    const p=(j-1.5)*l*.227;
    b(M.dark,.095,.64,.732,-a*w*.234,1.41,p);
    b(M.glass,.097,.526,.619,-a*w*.245,1.41,p);
    for(let i=0;i<5;i++){
     b(i===1?M.amber:M.lamp,.042,.016,.121+.064*((i+j)%5),-a*w*.288,1.52-i*.046,p-.043);
     b(i%3?M.rubber:M.warn,.096,.036,.059,-a*w*.407,.975,p+(i-2)*.103);
    }
   }
   b(M.edge,.52,.064,l,a*.09,1.866);
   return;
  }
  case 'station':{
   b(M.dark,w,.92,l,0,.46);b(M.panel,w,.103,l,0,.965,0,-.093);
   b(M.edge,w,.78,l*.36,0,1.36,l*.27);
   const count=Math.max(2,Math.floor(w/.81));
   for(let i=0;i<count;i++){
    const x=(i-(count-1)*.5)*w/count,wd=w/count-.135;
    b(M.dark,wd,.617,.131,x,1.376,.093);
    b(M.glass,wd*.89,.516,.144,x,1.376,.062);
    for(let m=0;m<7;m++){
     b(m%5===0?M.warn:M.lamp,.025,.052+.16*((i+m*3)%6)/6,.037,x+wd*(m-3)*.102,1.29,-.019);
     b(M.dark,.055,.036,.063,x+wd*(m-3)*.107,1,-.28);
    }
    b(M.lamp,wd*.69,.027,.04,x,1.518,-.019);
   }
   return;
  }
  case 'seat':{
   b(M.dark,.29,.45,.32,0,.225,0);b(M.rubber,w,.13,l*.88,0,.46,0);
   b(M.rubber,w*.91,.72,.155,0,.86,-.235,-.082);
   b(M.dark,w*.63,.25,.13,0,1.3,-.25);
   b(M.edge,w*.59,.06,.18,0,1.24,-.26);
   for(const a of [-1,1]){
    b(M.strap,.062,.61,.038,a*.119,.89,-.14,-.07);
    b(M.dark,.07,.07,.46,a*(w*.5-.036),.67,-.032);
   }
   return;
  }
  case 'dash':{
   b(M.dark,w,.78,l,0,.39,0);b(M.edge,w,.09,l,0,.8,0,-.18);
   for(let j=0;j<7;j++)b(j%3===0?M.amber:M.lamp,.042,.022,.049,(j-3)*w*.103,.778,-l*.41);
   return;
  }
  case 'lift':case 'hoist':{
   b(M.dark,w,.038,l,0,.021,0);
   for(const a of [-1,1]){
    b(M.warn,w,.012,.084,0,.046,a*(l*.5-.14));
    b(M.edge,.105,2.52,.23,-f.side*(w*.5-.13),1.26,a*(l*.5-.19));
    b(M.amber,.115,1.22,.043,-f.side*(w*.5-.13),1.39,a*(l*.5-.33));
    for(let j=0;j<6;j++)b(M.dark,.13,.015,.079,(j-2.5)*w/7,.056,a*(l*.5-.136),0,.42);
   }
   for(let j=-2;j<=2;j++)b(M.edge,.035,.01,l*.76,w*j/5,.045,0);
   return;
  }
  case 'cryo':case 'chamber':case 'vault':{
   const along=l>w,depth=along?w:l,length=along?l:w;
   const n=Math.max(1,Math.floor(depth/.78)),size=(depth-.1)/n;
   for(let j=0;j<n;j++){
    const off=(j-(n-1)*.5)*size;
    const bed=(m,ww,h,ll,y,d=0)=>b(m,along?ww:ll,h,along?ll:ww,along?off:d,y,along?d:off);
    bed(M.dark,size*.88,.36,length*.87,.18);bed(M.panel,size*.98,.29,length*.96,.49);
    bed(M.glass,size*.81,.24,length*.78,.73);
    for(const a of [-1,1]){
     bed(M.edge,size*.98,.21,.122,.73,length*.39*a);
     bed(M.lamp,size*.69,.041,.045,.833,length*.39*a);
     bed(M.panel,size*.88,.055,.067,.856,length*.16*a);
    }
   }
   return;
  }
  case 'med':case 'iso':case 'rescue':case 'bio':{
   b(M.dark,w*.58,.56,l*.6,0,.28);
   b(M.white,w,.19,l,0,.66);
   b(M.glass,w*.88,.116,l*.84,0,.812);
   b(M.white,w*.22,.195,l*.73,-w*.31,.93,0,0,0,-.23);
   b(M.edge,.062,1.68,.057,w*.4,.92,-l*.385);
   b(M.dark,.44,.32,.094,w*.388,1.6,-l*.384);
   b(M.lamp,.346,.225,.104,w*.388,1.6,-l*.384);
   for(const d of [-1,1]){
    b(M.red,.17,.047,.015,0,.65,d*l*.5);b(M.red,.047,.15,.014,0,.65,d*l*.5);
   }
   return;
  }
  case 'reactor':case 'port':case 'starboard':case 'cooling':case 'grid':case 'resonator':case 'drum':case 'battery':{
   const n=Math.max(2,Math.floor(w/.88));
   for(let i=0;i<n;i++){
    const dx=(i-(n-1)*.5)*w/n,r=Math.min(.48*l,w/(n*2.35));
    c(M.dark,r,2.35,dx,1.17,0);
    c(k==='cooling'?M.glass:M.edge,r*1.04,1.43,dx,1.19,0);
    for(const h of [.26,.63,1.66,2.07])c(M.panel,r*1.15,.095,dx,h,0);
    for(const h of [.51,1.81])c(k==='reactor'||k==='resonator'?M.lamp:M.amber,r*1.06,.062,dx,h,0);
    c(M.dark,r*.4,.31,dx,2.45,0);
    if(k==='reactor')for(const s of [-1,1])b(M.lamp,.051,.77,.038,dx,1.125,s*r*1.04);
   }
   return;
  }
  case 'locker':case 'bunks':case 'eva':case 'cells':case 'airlock':case 'ready':case 'gear':{
   rack();
   if(k==='bunks'){
    for(const y of [.5,1.38])for(const a of [-1,1]){
     b(M.rubber,w*.92,.525,.024,0,y+.078,l*.5*a);
     b(M.panel,w*.92,.1,.09,0,y-.12,l*.48*a);
     b(M.lamp,.29,.034,.028,w*.322,y+.31,l*.5*a);
    }
   }else{
    const n=Math.max(2,Math.floor(w/.71));
    for(let j=0;j<n;j++){
     const px=(j-(n-1)*.5)*w/n;
     b(k==='cells'||k==='airlock'?M.glass:M.panel,w/n-.065,1.82,l+.021,px,1,0);
     for(const m of [.33,1.68,1.74])b(M.dark,w/n*.58,.025,l+.041,px,m,0);
     b(k==='eva'?M.warn:M.dark,.071,.18,l+.047,px+w/n*.26,1,0);
    }
   }
   return;
  }
  case 'hold':case 'packing':case 'spares':case 'bay':case 'tow':case 'dock':case 'tender':{
   b(M.dark,w,.145,l,0,.073);
   if(k==='tow'){
    c(M.edge,l*.42,w*.91,0,.65,0,0,PI/2);
    for(let j=-2;j<=2;j++)c(M.dark,l*.448,.147,w*.19*j,.65,0,0,PI/2);
    return;
   }
   const n=Math.max(1,Math.floor(w/.75));
   for(let j=0;j<n;j++)for(let m=0;m<1+(j%2);m++){
    const px=w*(j-(n-1)*.5)/n,y=.5+m*.72;
    b(M.crate,w/n-.046,.68,l-.08,px,y,0);
    for(const a of [-1,1])b(M.dark,.058,.694,l-.061,px+(w/n)*.313*a,y,0);
    b(M.warn,.23,.157,l-.041,px,y+.08);
    for(const a of [-1,1])b(M.edge,w/n-.041,.051,l-.067,px,y+.283*a);
   }
   return;
  }
  case 'arsenal':case 'range':case 'workshop':{
   rack();
   const n=Math.floor(w/.45);
   for(let j=0;j<n;j++){
    const px=(j-(n-1)*.5)*w/n;
    b(M.dark,.193,.86,.066,px,.945,-l*.51*a);
    b(M.rubber,.078,.51,.076,px,1.48,-l*.51*a);
    b(M.warn,.121,.047,.105,px,.72,-l*.51*a);
   }
   b(M.amber,w*.92,.022,.124,0,1.86,-l*.47*a);
   return;
  }
  case 'hydro':case 'mess':case 'sample':{
   rack(.85);
   const count=Math.floor(w/.48);
   for(let j=0;j<count;j++){
    const px=(j-(count-1)*.5)*w/count;
    c(M.dark,.171,.19,px,.956,0);
    c(k==='sample'?M.glass:k==='hydro'?M.crate:M.white,.144,k==='mess'?.112:.48,px,1.07,0);
    if(k==='hydro')for(const d of [-1,1])b(M.green,.15,.36,.066,px+d*.11,1.34,0,0,0,-d*.61);
   }
   return;
  }
  default:{
   rack(.73);b(M.panel,w,.081,l,0,.78);
   const n=Math.max(1,Math.floor(w/.88));
   for(let j=0;j<n;j++){
    const px=(j-(n-1)*.5)*w/n;
    b(M.dark,.55,.42,.18,px,1.055,.15*a);
    b(M.glass,.48,.34,.19,px,1.055,.15*a);
    for(let i=0;i<4;i++)b(i===0?M.amber:M.lamp,.18+.05*(i%3),.015,.203,px,1.16-i*.047,.15*a);
    b(M.dark,.54,.055,.22,px,.842,-.23*a);
   }
  }
 }
}
