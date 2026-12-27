// V225 — Original civilian vehicles of the 2180s, drawn from curves: a body is a cross-section carried along its length, wheel arches cut into the sill.
// One geometry per type (and two for wheels), instanced. Paint, lamps and braking are per-vehicle attributes, so a whole street is a handful of draws.
import {FLEET} from '../earth/traffic.mjs';
// Smooth curve through [z, value] pairs, without overshoot.
export function curve(P){const n=P.length,m=[],k=[];for(let i=0;i<n-1;i++)k.push((P[i+1][1]-P[i][1])/(P[i+1][0]-P[i][0]));for(let i=0;i<n;i++)m.push(i===0?k[0]:i===n-1?k[n-2]:k[i-1]*k[i]<=0?0:2*k[i-1]*k[i]/(k[i-1]+k[i]));
 return z=>{if(z<=P[0][0])return P[0][1];if(z>=P[n-1][0])return P[n-1][1];let i=0;while(z>P[i+1][0])i++;const h=P[i+1][0]-P[i][0],t=(z-P[i][0])/h,a=t*t,b=a*t;return(2*b-3*a+1)*P[i][1]+(b-2*a+t)*h*m[i]+(3*a-2*b)*P[i+1][1]+(b-a)*h*m[i+1];};}
// Surfaces: [red, green, blue, share of paint, roughness, metal, lamp]. Lamps: 1 head, 2 tail, 3 left signal, 4 right signal, 5 always lit, 6 beacon.
export const SKIN={paint:[1,1,1,1,.3,.42,0],glass:[.012,.017,.02,0,.06,.55,0],trim:[.022,.023,.025,0,.62,.15,0],metal:[.42,.43,.44,0,.34,.85,0],tyre:[.013,.013,.014,0,.88,0,0],head:[.8,.85,.9,0,.2,.1,1],tail:[.35,.015,.01,0,.25,.1,2],left:[.4,.16,.02,0,.25,.1,3],right:[.4,.16,.02,0,.25,.1,4],sign:[.5,.34,.12,0,.4,0,5],beacon:[.3,.35,.5,0,.2,.1,6],stop:[.2,.012,.008,0,.3,0,7],wait:[.2,.11,.01,0,.3,0,8],go:[.01,.16,.07,0,.3,0,9],pale:[.62,.62,.59,0,.55,.1,0],cloth:[.045,.05,.055,0,.92,0,0],skin:[.02,.02,.022,0,.35,.2,0]};

export function builder(){const pos=[],nor=[],col=[],kin=[];
 const vert=(p,n,s)=>{pos.push(p[0],p[1],p[2]);const l=Math.hypot(n[0],n[1],n[2])||1;nor.push(n[0]/l,n[1]/l,n[2]/l);col.push(s[0],s[1],s[2]);kin.push(s[3],s[4],s[5],s[6]);};
 const tri=(a,b,c,na,nb,nc,s)=>{vert(a,na,s);vert(b,nb,s);vert(c,nc,s);};
 const g={
  // A grid of points [row][column] with smooth normals; `pick(row,column)` names the surface of each quad, or null for a hole.
  sheet(G,pick,flip=false){const R=G.length,C=G[0].length,N=G.map((row,i)=>row.map((p,j)=>{const a=G[Math.min(R-1,i+1)][j],b=G[Math.max(0,i-1)][j],c=G[i][Math.min(C-1,j+1)],d=G[i][Math.max(0,j-1)],u=[a[0]-b[0],a[1]-b[1],a[2]-b[2]],v=[c[0]-d[0],c[1]-d[1],c[2]-d[2]],k=flip?-1:1;return[(u[1]*v[2]-u[2]*v[1])*k,(u[2]*v[0]-u[0]*v[2])*k,(u[0]*v[1]-u[1]*v[0])*k];}));
   for(let i=0;i<R-1;i++)for(let j=0;j<C-1;j++){const s=pick(i,j);if(!s)continue;const a=[i,j],b=[i+1,j],c=[i+1,j+1],d=[i,j+1],q=flip?[a,d,c,b]:[a,b,c,d],P=q.map(([y,x])=>G[y][x]),M=q.map(([y,x])=>N[y][x]);tri(P[0],P[1],P[2],M[0],M[1],M[2],s);tri(P[0],P[2],P[3],M[0],M[2],M[3],s);}},
  // One triangle that faces n.
  fan(a,b,c,n,s){const f=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);f*n[2]>0?tri(a,b,c,n,n,n,s):tri(a,c,b,n,n,n,s);},
  // Box with chamfered edges, optional turn about x.
  box(w,h,d,x,y,z,s,rx=0,ch=.012){const a=w/2,b=h/2,c=d/2,k=Math.min(ch,a*.8,b*.8,c*.8),co=Math.cos(rx),si=Math.sin(rx),T=p=>[p[0]+x,p[1]*co-p[2]*si+y,p[1]*si+p[2]*co+z],N=p=>[p[0],p[1]*co-p[2]*si,p[1]*si+p[2]*co];
   const face=(P,n)=>{const o=P.map(T),m=N(n);for(let i=1;i<o.length-1;i++){const u=[o[i][0]-o[0][0],o[i][1]-o[0][1],o[i][2]-o[0][2]],v=[o[i+1][0]-o[0][0],o[i+1][1]-o[0][1],o[i+1][2]-o[0][2]],f=(u[1]*v[2]-u[2]*v[1])*m[0]+(u[2]*v[0]-u[0]*v[2])*m[1]+(u[0]*v[1]-u[1]*v[0])*m[2];f>0?tri(o[0],o[i],o[i+1],m,m,m,s):tri(o[0],o[i+1],o[i],m,m,m,s);}};
   for(const e of [-1,1]){face([[e*a,-b+k,-c+k],[e*a,b-k,-c+k],[e*a,b-k,c-k],[e*a,-b+k,c-k]],[e,0,0]);face([[-a+k,e*b,-c+k],[a-k,e*b,-c+k],[a-k,e*b,c-k],[-a+k,e*b,c-k]],[0,e,0]);face([[-a+k,-b+k,e*c],[a-k,-b+k,e*c],[a-k,b-k,e*c],[-a+k,b-k,e*c]],[0,0,e]);
    for(const f of [-1,1]){face([[e*a,f*(b-k),-c+k],[e*(a-k),f*b,-c+k],[e*(a-k),f*b,c-k],[e*a,f*(b-k),c-k]],[e,f,0]);face([[e*a,-b+k,f*(c-k)],[e*(a-k),-b+k,f*c],[e*(a-k),b-k,f*c],[e*a,b-k,f*(c-k)]],[e,0,f]);face([[-a+k,e*b,f*(c-k)],[-a+k,e*(b-k),f*c],[a-k,e*(b-k),f*c],[a-k,e*b,f*(c-k)]],[0,e,f]);}}},
  // A closed skin along z: at(z) gives {w, lo, hi, e} (half width, bottom, top, squareness); pick(z, y, side) names the surface.
  skin(Z,at,pick,n=32){const rows=Z.map(z=>{const q=at(z),row=[];for(let i=0;i<=n;i++){const a=i/n*Math.PI*2-Math.PI/2,c=Math.cos(a),s=Math.sin(a),k=2/(q.e??4);row.push([Math.sign(c)*Math.abs(c)**k*q.w+(q.x??0),(q.lo+q.hi)/2+Math.sign(s)*Math.abs(s)**k*(q.hi-q.lo)/2,z]);}return row;});g.sheet(rows,(i,j)=>pick((Z[i]+Z[i+1])/2,(rows[i][j][1]+rows[i+1][j+1][1])/2,Math.sign(rows[i][j][0]+rows[i][j+1][0]),j),true);for(const [i,d] of [[0,-1],[Z.length-1,1]]){const q=at(Z[i]),c=[q.x??0,(q.lo+q.hi)/2,Z[i]];for(let j=0;j<n;j++)g.fan(c,rows[i][j],rows[i][j+1],[0,0,d],pick(Z[i],c[1],0,j));}},
  // Tapered tube through [x,y,z,r] points, with round ends.
  tube(P,s,n=10,cap=1){const rows=[],M=P.length,add=(c,r,X,Y,D,o)=>{const row=[];for(let i=0;i<=n;i++){const a=i/n*Math.PI*2,u=Math.cos(a)*r,v=Math.sin(a)*r;row.push([c[0]+X[0]*u+Y[0]*v+D[0]*o,c[1]+X[1]*u+Y[1]*v+D[1]*o,c[2]+X[2]*u+Y[2]*v+D[2]*o]);}rows.push(row);};
   for(let i=0;i<M;i++){const a=P[Math.max(0,i-1)],b=P[Math.min(M-1,i+1)];let D=[b[0]-a[0],b[1]-a[1],b[2]-a[2]];const L=Math.hypot(...D)||1;D=D.map(v=>v/L);const U=Math.abs(D[1])>.9?[1,0,0]:[0,1,0];let X=[U[1]*D[2]-U[2]*D[1],U[2]*D[0]-U[0]*D[2],U[0]*D[1]-U[1]*D[0]];const l=Math.hypot(...X)||1;X=X.map(v=>v/l);const Y=[D[1]*X[2]-D[2]*X[1],D[2]*X[0]-D[0]*X[2],D[0]*X[1]-D[1]*X[0]],r=P[i][3];
    if(!i){add(P[i],.001,X,Y,D,-r*cap);add(P[i],r*.7,X,Y,D,-r*.7*cap);}add(P[i],r,X,Y,D,0);if(i===M-1){add(P[i],r*.7,X,Y,D,r*.7*cap);add(P[i],.001,X,Y,D,r*cap);}}
   g.sheet(rows,()=>s,true);},
  // Solid of revolution about the x axis: [x, radius] outline.
  wheel(P,pick,n=28){const rows=[];for(let i=0;i<=n;i++){const a=i/n*Math.PI*2;rows.push(P.map(([x,r])=>[x,Math.cos(a)*r,Math.sin(a)*r]));}g.sheet(rows,(i,j)=>pick(j,i),true);},
  done(T){const b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(pos,3));b.setAttribute('normal',new T.Float32BufferAttribute(nor,3));b.setAttribute('color',new T.Float32BufferAttribute(col,3));b.setAttribute('aKind',new T.Float32BufferAttribute(kin,4));return b;}
 };return g;}

// Body shapes. top/belt/half/roof: curves along z, front positive, in metres from the middle. glass: spans of the windscreen and the rear window; posts: paint between side windows.
const SHAPE={
 pod:{R:.31,top:[[-1.65,.86],[-1.5,1.12],[-1.05,1.52],[-.2,1.66],[.5,1.6],[1.12,1.12],[1.45,.84],[1.65,.58]],belt:[[-1.65,.74],[-1.2,.93],[.5,.88],[1.1,.8],[1.65,.52]],half:[[-1.65,.58],[-1.5,.76],[-.9,.85],[.8,.85],[1.4,.76],[1.65,.52]],roof:[[-1.65,.52],[-1.2,.6],[-.3,.62],[.5,.6],[1.2,.66],[1.65,.46]],sill:.24,screen:[.52,1.22],rear:[-1.46,-.98],posts:[[-1.7,-1.02],[-.34,-.27],[.98,1.7]],doors:[-.31,.72]},
 saloon:{R:.345,top:[[-2.37,.72],[-2.2,.92],[-1.75,1.02],[-.95,1.36],[-.1,1.42],[.45,1.36],[1.25,.96],[1.95,.8],[2.37,.54]],belt:[[-2.37,.66],[-2,.88],[0,.88],[1.25,.86],[2,.74],[2.37,.48]],half:[[-2.37,.66],[-2.2,.84],[-1.4,.95],[.9,.96],[1.9,.87],[2.2,.74],[2.37,.54]],roof:[[-2.37,.6],[-1.75,.78],[-.95,.62],[0,.63],[.45,.62],[1.25,.8],[2,.74],[2.37,.48]],sill:.23,screen:[.46,1.27],rear:[-1.74,-.94],posts:[[-2.4,-1.32],[-.2,-.12],[1.0,2.4]],doors:[-1.02,-.16,.86]},
 van:{R:.36,top:[[-2.75,1.95],[-2.6,2.16],[-2,2.24],[.9,2.24],[1.45,2.05],[2.18,1.16],[2.5,.98],[2.75,.6]],belt:[[-2.75,1.05],[0,1.08],[1.5,1.06],[2.2,1.0],[2.75,.52]],half:[[-2.75,.88],[-2.62,.98],[-2,1.01],[1.6,1.01],[2.4,.92],[2.75,.62]],roof:[[-2.75,.78],[-2.4,.84],[1,.84],[1.5,.8],[2.2,.86],[2.75,.56]],sill:.27,screen:[1.42,2.2],rear:null,posts:[[-2.8,.62],[1.95,2.8]],doors:[-.95,.58,1.66]},
 hauler:{R:.5,top:[[1.98,2.42],[2.15,2.62],[3.1,2.62],[3.55,2.42],[4.08,1.5],[4.24,1.22],[4.35,.9]],belt:[[1.98,1.42],[3.5,1.42],[4.1,1.3],[4.35,.86]],half:[[1.98,1.12],[2.1,1.2],[3.7,1.2],[4.15,1.08],[4.35,.88]],roof:[[1.98,.96],[2.2,1.04],[3.1,1.04],[3.6,1.0],[4.1,1.02],[4.35,.82]],sill:.42,screen:[3.5,4.12],rear:null,posts:[[1.9,2.75],[3.86,4.4]],doors:[2.62,3.72]},
 bus:{R:.48,top:[[-5.7,2.6],[-5.5,2.95],[-5,3.05],[4.7,3.05],[5.25,2.86],[5.55,2.1],[5.7,1.0]],belt:[[-5.7,1.15],[4.8,1.02],[5.4,.96],[5.7,.72]],half:[[-5.7,1.06],[-5.5,1.22],[-5,1.26],[4.9,1.26],[5.45,1.14],[5.7,.88]],roof:[[-5.7,.96],[-5.2,1.1],[4.8,1.1],[5.3,1.02],[5.7,.82]],sill:.27,screen:[4.96,5.62],rear:[-5.66,-5.45],posts:[[-5.8,-5.05],[-3.62,-3.54],[-1.86,-1.78],[-.1,-.02],[1.66,1.74],[4.62,4.72]],doors:[-1.82,-.06,4.66]},
 patrol:{R:.4,top:[[-2.52,1.05],[-2.4,1.5],[-2,1.68],[-.4,1.72],[.45,1.66],[1.2,1.14],[2.1,1.0],[2.52,.66]],belt:[[-2.52,.98],[0,1.04],[1.2,1.02],[2.1,.9],[2.52,.58]],half:[[-2.52,.84],[-2.35,.97],[-1.6,1.02],[1.2,1.02],[2.1,.94],[2.52,.68]],roof:[[-2.52,.74],[-2,.76],[.4,.74],[1.2,.88],[2.1,.82],[2.52,.6]],sill:.34,screen:[.46,1.22],rear:[-2.46,-2.05],posts:[[-2.6,-1.72],[-.44,-.34],[.98,2.6]],doors:[-1.3,-.39,.9]}
};
export const wheelsOf=type=>{const S=FLEET[type],f=S.len/2-S.nose,q=type==='bike'?.315:SHAPE[type].R,x=type==='bike'?0:S.wid/2-(S.wid>2.4?.2:.135),w=type==='bike'?.13:S.wid>2.4?.3:.22;const list=[{z:f,front:true},{z:f-S.base}];if(type==='hauler')list.push({z:f-S.base-1.12});return list.flatMap(o=>type==='bike'?[{...o,x:0,r:q,w}]:[-1,1].map(s=>({...o,x:s*x,r:q,w,s})));};

function motor(type){const S=FLEET[type],Q=SHAPE[type],g=builder(),K=SKIN,top=curve(Q.top),belt=curve(Q.belt),half=curve(Q.half),roof=curve(Q.roof),z0=Q.top[0][0],z1=Q.top.at(-1)[0],axles=[...new Set(wheelsOf(type).map(w=>w.z))],hole=Q.R+.055;
 const sill=z=>{let y=Q.sill+Math.max(0,Math.abs(z)-S.len*.36)*.1;for(const a of axles){const d=Math.abs(z-a);if(d<hole)y=Math.max(y,Q.R+Math.sqrt(hole*hole-d*d));}return y;};
 const ring=z=>{const W=half(z),B=belt(z),H=Math.max(top(z),B+.001),G=Math.min(roof(z),W*.93),s=Math.min(sill(z),B-.06),t=.09*Math.min(1,(H-B)/.35),y=k=>s+(B-s)*k;return[[W*.8,s],[W*.95,s+.012],[W*.985,y(.24)],[W,y(.55)],[W*.99,y(.8)],[W*.95,B],[W*.925,B+Math.min(.02,(H-B)*.2)],[G+(W*.925-G)*.42,B+(H-B)*.56],[G,H-t],[G*.88,H-t*.18],[G*.5,H+.012],[0,H+.02]];};
 const zs=[];const step=S.len>7?.16:.1;for(let z=z0;z<z1-1e-6;z+=step)zs.push(z);zs.push(z1);for(const a of axles)for(let k=0;k<=12;k++){const z=a+Math.cos(k/12*Math.PI)*hole;if(z>z0&&z<z1)zs.push(z,k===0?z+.004:k===12?z-.004:z);}for(const e of [Q.screen,Q.rear,...Q.posts])if(e)for(const z of e)if(z>z0&&z<z1)zs.push(z);zs.push(z0+.03,z1-.03);zs.sort((a,b)=>a-b);
 const Z=zs.filter((z,i)=>!i||z-zs[i-1]>.0035),rings=Z.map(ring),inside=(r,z)=>r&&z>r[0]&&z<r[1],post=z=>Q.posts.some(r=>inside(r,z)),low=S.wid>2.4||type==='patrol';
 for(const s of [-1,1]){const band=(a,b,pick)=>g.sheet(rings.map((r,i)=>r.slice(a,b+1).map(p=>[p[0]*s,p[1],Z[i]])),(i,j)=>pick((Z[i]+Z[i+1])/2,j),s>0);
  band(0,5,(z,j)=>j<2&&(low||j<1)?K.trim:K.paint);band(5,8,z=>{const h=top(z)-belt(z);return h<.13||post(z)&&!inside(Q.screen,z)||inside(Q.screen,z)&&h<.3?type==='hauler'||!inside(Q.screen,z)?K.paint:K.glass:K.glass;});band(8,11,z=>inside(Q.screen,z)||inside(Q.rear,z)?K.glass:K.paint);
  // Ends.
  for(const [i,n] of [[0,-1],[Z.length-1,1]]){const r=rings[i],c=[0,(r[0][1]+r[11][1])/2,Z[i]+n*.015];for(let j=0;j<11;j++){const a=[r[j][0]*s,r[j][1],Z[i]],b=[r[j+1][0]*s,r[j+1][1],Z[i]];g.fan(c,a,b,[0,0,n],K.paint);}g.fan(c,[0,r[0][1],Z[i]],[r[0][0]*s,r[0][1],Z[i]],[0,0,n],K.paint);}

  // Door seams and handles that follow the skin.
  const on=(z,k)=>{const r=ring(z),j=Math.min(r.length-2,Math.floor(k)),t=k-j;return[(r[j][0]+(r[j+1][0]-r[j][0])*t+.003)*s,r[j][1]+(r[j+1][1]-r[j][1])*t,z];};
  for(const z of Q.doors){if(axles.some(a=>Math.abs(z-a)<hole))continue;g.sheet([z-.006,z+.006].map(q=>[1.2,2,2.6,3.2,4,4.6,5].map(k=>on(q,k))),()=>K.trim,s>0);}
  for(let i=1;i<Q.doors.length;i++){const z=Q.doors[i-1]+.16,p=on(z,4.25);g.box(.018,.022,.15,p[0],p[1],z,K.metal,0,.006);}
  // Lower flank strip, camera pod instead of a mirror.
  const a=Q.screen[0]+.22,m=on(a,5);g.box(.13,.035,.05,m[0]+s*.05,m[1]+.05,a,K.trim,0,.01);g.box(.055,.07,.11,m[0]+s*.115,m[1]+.06,a-.01,K.paint,0,.02);
  // Lamps wrap around both corners: light line, signal beside it.
  const lampZ=(f,k,d)=>{let z=f?z1:z0;for(let i=0;i<80;i++){if(half(z)>=k)break;z-=f?.01:-.01;}return z+d;};
  const strip=(f,y0,y1,k0,k1,skin)=>{const N=8,rows=[];for(let i=0;i<=N;i++){const x=k0+(k1-k0)*i/N,z=lampZ(f,x,f?.012:-.012);rows.push([[x*s,y0(z),z],[x*s,y1(z),z]]);}g.sheet(rows,()=>skin,f?s<0:s>0);};
  const wf=half(z1),wr=half(z0),hb=Q.belt.at(-1)[1],rb=Q.belt[0][1],mw=Math.max(...Q.half.map(q=>q[1]));
  strip(true,()=>hb-.10,()=>hb-.045,wf*.42,Math.min(mw*.93,wf+.26),K.head);strip(true,()=>hb-.15,()=>hb-.118,wf*.8,Math.min(mw*.93,wf+.24),s>0?K.left:K.right);
  strip(false,()=>rb-.11,()=>rb-.05,wr*.12,Math.min(mw*.95,wr+.16),K.tail);strip(false,()=>rb-.165,()=>rb-.13,wr*.62,Math.min(mw*.95,wr+.15),s>0?K.left:K.right);}
 g.box(half(z0)*1.7,.16,.05,0,Q.sill+Math.max(0,-z0-S.len*.36)*.1+.12,z0-.012,K.trim,0,.02);
 // Belly, number plates, sensor mast.
 g.box(S.wid*.62,Math.min(.62,Q.belt[1][1]-.35),S.len*.93,0,Q.sill+Math.min(.62,Q.belt[1][1]-.35)/2+.01,type==='hauler'?0:(z0+z1)/2,K.trim);g.box(S.wid*.55,.12,.05,0,Q.sill+.14,z1-.01,K.trim);g.box(.42,.1,.012,0,Q.sill+.2,z0-.02,K.pale);g.box(.5,.05,.03,0,Q.sill+.05,z0,K.metal);
 const zt=Q.screen[0]-.3,yt=top(zt);g.box(.2,.05,.14,0,yt+.035,zt,K.trim,0,.02);
 if(type==='saloon'||type==='pod')g.box(roof(-.3)*1.25,.006,type==='pod'?.7:.95,0,top(-.35)+.021,type==='pod'?-.3:-.35,K.glass,0,.002);
 if(type==='van'){for(const x of [-.62,.62])g.box(.035,.05,2.8,x,2.28,-.7,K.trim,0,.012);g.box(.01,1.45,.012,0,1.22,z0-.012,K.trim);for(const s of [-1,1])g.box(.02,.02,2.3,s*1.012,.98,-1.6,K.trim,0,.004);}
 if(type==='patrol'){g.box(1.15,.075,.2,0,1.775,-.25,K.trim,0,.02);for(const x of [-.38,.38])g.box(.32,.06,.17,x,1.83,-.25,K.beacon,0,.02);for(const s of [-1,1])g.box(.008,.16,2.7,s*1.021,.8,-.1,K.pale,0,.002);g.box(1.3,.14,.08,0,.58,z1+.03,K.trim,0,.03);}
 if(type==='bus'){g.box(1.5,.2,.03,0,2.62,5.35,K.sign,-.3,.01);for(const z of [-3.6,.2,3])g.box(1.7,.2,1.7,0,3.13,z,K.pale,0,.06);for(const z of [-.96,3.2])for(const s of [-1,1]){g.box(.012,2.05,1.36,s*1.262,1.45,z,K.trim,0,.004);for(const q of [-.33,.33])g.box(.014,1.86,.58,s*1.266,1.46,z+q,K.glass,0,.004);g.box(.016,.05,1.36,s*1.268,2.5,z,K.metal,0,.004);}for(const s of [-1,1])g.box(.01,.06,9.6,s*1.262,.66,-.2,K.metal,0,.003);}
 if(type==='hauler'){g.box(.9,.2,6.1,0,.78,-1.2,K.trim);g.box(2.4,.1,6.1,0,.98,-1.3,K.metal,0,.02);g.box(2.4,2.1,6.0,0,2.1,-1.33,K.pale,0,.05);for(let i=0;i<13;i++)for(const s of [-1,1])g.box(.05,1.86,.16,s*1.215,2.1,-4.0+i*.445,K.pale,0,.018);for(const s of [-1,1]){g.box(.03,.12,6,s*1.215,3.1,-1.33,K.metal,0,.008);g.box(.03,.12,6,s*1.215,1.1,-1.33,K.metal,0,.008);g.box(.5,.4,1.3,s*.92,.72,.55,K.trim,0,.05);g.box(.04,1.9,.07,s*.55,2.05,-4.345,K.metal,0,.01);g.box(.05,.34,.02,s*1.0,.82,-4.35,K.tail,0,.006);}g.box(2.3,.05,.5,0,.55,-4.1,K.trim);g.box(1.7,.35,.9,0,2.78,2.65,K.paint,.18,.1);}
 return g;}

function bike(){const g=builder(),K=SKIN,f=FLEET.bike.len/2-FLEET.bike.nose,b=f-FLEET.bike.base;
 g.tube([[0,.62,f-.22,.055],[0,.72,.28,.12],[0,.7,-.05,.15],[0,.72,-.42,.12],[0,.84,-.82,.05]],K.paint,12);g.tube([[0,.44,.24,.12],[0,.42,-.12,.15],[0,.4,-.36,.1]],K.trim,12);g.tube([[0,.8,.02,.1],[0,.8,-.3,.12],[0,.83,-.52,.09]],K.cloth,10);
 for(const s of [-1,1]){g.tube([[s*.075,.32,f,.026],[s*.07,.66,f-.16,.03],[s*.06,.92,f-.29,.026]],K.metal,8);g.tube([[s*.08,.32,b,.028],[s*.09,.45,-.25,.04]],K.metal,8);g.tube([[s*.05,.96,f-.32,.018],[s*.3,.99,f-.42,.018]],K.trim,8);}
 g.tube([[0,.9,f-.18,.09],[0,1.05,f-.3,.05]],K.paint,12);g.box(.16,.07,.03,0,.86,f-.08,K.head,-.2,.012);g.box(.15,.05,.03,0,.83,-.9,K.tail,.1,.01);for(const s of [-1,1])g.box(.03,.03,.04,s*.14,.82,-.86,s>0?K.left:K.right,0,.01);
 // Rider: hips, back, helmet, limbs.
 g.tube([[0,.95,-.26,.155],[0,1.1,-.2,.16],[0,1.3,-.06,.175],[0,1.44,.03,.13],[0,1.52,.06,.065]],K.paint,14);g.tube([[0,1.62,.09,.118],[0,1.68,.09,.122]],K.pale,14);g.tube([[-.05,1.63,.17,.066],[.05,1.63,.17,.066]],K.glass,12);g.tube([[0,1.18,-.3,.13],[0,1.34,-.2,.13]],K.cloth,12);
 for(const s of [-1,1]){g.tube([[s*.18,1.4,.0,.062],[s*.29,1.18,.16,.05],[s*.27,1.02,f-.44,.04]],K.cloth,10);g.tube([[s*.1,.94,-.2,.088],[s*.17,.8,.18,.07],[s*.17,.45,.04,.05],[s*.17,.36,.06,.05]],K.cloth,10);g.tube([[s*.17,.34,.0,.045],[s*.17,.34,.17,.04]],K.trim,10);}
 return g;}
const wheelGeo=()=>{const g=builder(),K=SKIN;g.wheel([[-.5,.66],[-.5,.9],[-.36,.99],[-.12,1],[.12,1],[.36,.99],[.5,.9],[.5,.7]],()=>K.tyre);g.wheel([[.5,.7],[.34,.68],[.3,.6],[.38,.5],[.44,.16],[.46,.001]],(j,i)=>j<2||j>3?K.metal:i%4<2?K.metal:K.trim);g.wheel([[-.46,.001],[-.4,.5],[-.5,.66]],()=>K.trim);return g;};

export const PAINTS=[[.62,.63,.62],[.055,.06,.065],[.3,.32,.33],[.16,.05,.045],[.05,.11,.18],[.42,.4,.35],[.08,.14,.11],[.5,.29,.09],[.72,.72,.69],[.13,.14,.17],[.09,.17,.2],[.36,.09,.05]];
export function vehicleMaterial(T){const m=new T.MeshStandardMaterial({vertexColors:true,envMapIntensity:1.15}),u={uTime:{value:0},uNight:{value:0}};m.userData.u=u;m.customProgramCacheKey=()=>'el-vehicle';
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader='attribute vec4 aKind;attribute vec3 aPaint;attribute vec4 aLamp;varying vec4 vKind;varying vec3 vPaint;varying vec4 vLamp;varying vec3 vHere;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvKind=aKind;vPaint=aPaint;vLamp=aLamp;vHere=position;');
  s.fragmentShader='uniform float uTime,uNight;varying vec4 vKind;varying vec3 vPaint;varying vec4 vLamp;varying vec3 vHere;\nfloat hl(vec3 p){return fract(sin(dot(floor(p),vec3(12.99,78.23,37.72)))*43758.5);}\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=mix(vec3(1.),vPaint,vKind.x);float dust=smoothstep(.85,.15,vHere.y)*(.35+.3*hl(vHere*23.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.145,.12),dust*.45*step(vKind.w,.5));')
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(vKind.y+dust*.4,.04,1.);').replace('#include <metalnessmap_fragment>','float metalnessFactor=vKind.z*(1.-dust*.6);')
   .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n{float k=vKind.w,bl=step(.5,fract(uTime*1.45));vec3 e=vec3(0.);if(k>8.5)e=vec3(.08,1.7,.75)*vLamp.z;else if(k>7.5)e=vec3(1.8,.85,.06)*vLamp.y;else if(k>6.5)e=vec3(2.,.07,.03)*vLamp.x;else if(k>5.5)e=vec3(.25,.5,1.6)*step(.5,fract(uTime*2.2+step(0.,vHere.x)*.5))*vLamp.w*1.8;else if(k>4.5)e=vec3(1.,.62,.2)*1.1;else if(k>3.5)e=vec3(1.7,.7,.06)*bl*step(.5,vLamp.z);else if(k>2.5)e=vec3(1.7,.7,.06)*bl*step(vLamp.z,-.5);else if(k>1.5)e=vec3(1.5,.03,.015)*(.12+vLamp.y*1.25+uNight*.35);else if(k>.5)e=vec3(1.,1.06,1.15)*(.55+vLamp.x*2.2);totalEmissiveRadiance+=e;}');};
 return m;}
export function buildVehicles(T){const list={};for(const k of Object.keys(FLEET))list[k]=(k==='bike'?bike():motor(k)).done(T);return{bodies:list,wheel:wheelGeo().done(T)};}

// Signal posts at the junctions that have lights: a slim mast, a hooded column of three lamps, a small one for people on foot.
export function signalGeo(){const g=builder(),K=SKIN;g.tube([[0,0,0,.075],[0,.5,0,.06],[0,3.25,0,.048]],K.trim,10);g.box(.26,.08,.26,0,.04,0,K.trim,0,.02);g.box(.26,.86,.16,0,2.86,.1,K.trim,0,.05);[['stop',3.13],['wait',2.87],['go',2.61]].forEach(([k,y])=>{g.box(.17,.17,.02,0,y,.185,K[k],0,.05);g.box(.21,.02,.11,0,y+.105,.235,K.trim,-.12,.006);for(const s of [-1,1])g.box(.015,.17,.08,s*.1,y,.22,K.trim,0,.004);});g.box(.05,.03,1.1,0,3.2,-.52,K.trim,0,.01);g.box(.12,.3,.1,.1,2.2,-.02,K.trim,0,.03);g.box(.1,.03,.005,0,2.35,.056,K.pale,0,.002);return g;}
// One kind of thing drawn many times with the vehicle material.
export function batch(T,root,mat,geo,n,shadow=true){geo.setAttribute('aPaint',new T.InstancedBufferAttribute(new Float32Array(n*3),3));geo.setAttribute('aLamp',new T.InstancedBufferAttribute(new Float32Array(n*4),4));const m=new T.InstancedMesh(geo,mat,n);m.frustumCulled=false;m.castShadow=shadow;m.receiveShadow=true;m.count=0;root.add(m);
 return{mesh:m,begin(){m.count=0;},add(M,paint,lamp=[1,0,0,1]){if(m.count>=n)return;m.setMatrixAt(m.count,M);geo.attributes.aPaint.setXYZ(m.count,...paint);geo.attributes.aLamp.setXYZW(m.count++,...lamp);},end(){m.visible=m.count>0;m.instanceMatrix.needsUpdate=geo.attributes.aPaint.needsUpdate=geo.attributes.aLamp.needsUpdate=true;},dispose(){geo.dispose();m.dispose();root.remove(m);}};}
// Draws a changing set of vehicles: {type,x,y,z,yaw,pitch,spin,steer,paint,brake,signal}.
export function createVehicleView(T,root,{count=32,bloc=[.4,.42,.4],shadow=true}={}){
 const {bodies,wheel}=buildVehicles(T),mat=vehicleMaterial(T),meshes={},M=new T.Matrix4(),W=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(0,0,0,'YXZ'),p=new T.Vector3(),s=new T.Vector3(),one=new T.Vector3(1,1,1);
 const make=(geo,n)=>{const g=geo.clone();g.setAttribute('aPaint',new T.InstancedBufferAttribute(new Float32Array(n*3),3));g.setAttribute('aLamp',new T.InstancedBufferAttribute(new Float32Array(n*4),4));const m=new T.InstancedMesh(g,mat,n);m.frustumCulled=false;m.castShadow=shadow;m.receiveShadow=true;m.count=0;root.add(m);return m;};
 for(const k in bodies){meshes[k]=make(bodies[k],count);bodies[k].dispose();}const wheels=make(wheel,count*6);wheel.dispose();
 // Beams on the road and glare, only after dark.
 const pix=(w,h,f)=>{const d=new Uint8Array(w*h*4);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const v=Math.max(0,Math.min(255,f((x+.5)/w,(y+.5)/h)*255));d.set([v,v,v,255],(y*w+x)*4);}const t=new T.DataTexture(d,w,h);t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true;return t;};
 const cone=pix(64,64,(x,y)=>{const a=.11+y*.36,d=Math.abs(x-.5)/a;return Math.max(0,1-d*d)**1.6*Math.min(1,y*7)*(1-y)**1.7*.95;}),spot=pix(32,32,(x,y)=>Math.max(0,1-Math.hypot(x-.5,y-.5)*2)**3);
 const pool=new T.PlaneGeometry(9,17);pool.rotateX(-Math.PI/2);pool.rotateY(Math.PI);pool.translate(0,.07,8.2);const poolMat=new T.MeshBasicMaterial({map:cone,color:0xcfe0f2,transparent:true,blending:T.AdditiveBlending,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,opacity:.0}),beams=new T.InstancedMesh(pool,poolMat,count);beams.frustumCulled=false;beams.renderOrder=3;beams.count=0;root.add(beams);
 const dots=new T.BufferGeometry(),dp=new Float32Array(count*12),dc=new Float32Array(count*12);dots.setAttribute('position',new T.BufferAttribute(dp,3));dots.setAttribute('color',new T.BufferAttribute(dc,3));const glareMat=new T.PointsMaterial({map:spot,size:1.5,vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false}),glare=new T.Points(dots,glareMat);glare.frustumCulled=false;root.add(glare);
 const parts=Object.fromEntries(Object.keys(FLEET).map(k=>[k,wheelsOf(k)]));
 return{material:mat,meshes,
  update(time,list,{night=0,eye=null}={}){mat.userData.u.uTime.value=time;mat.userData.u.uNight.value=night;const n={};let w=0,b=0,g=0;for(const k in meshes)n[k]=0;
   for(const c of list){const m=meshes[c.type],i=n[c.type]++;if(i>=count)continue;e.set(-c.pitch,c.yaw,0);q.setFromEuler(e);M.compose(p.set(c.x,c.y,c.z),q,one);m.setMatrixAt(i,M);const P=c.type==='patrol'?bloc:PAINTS[c.paint%PAINTS.length],L=[night>.2?1:0,c.brake?1:0,c.signal??0,1];
    m.geometry.attributes.aPaint.setXYZ(i,...P);m.geometry.attributes.aLamp.setXYZW(i,...L);
    const far=eye&&Math.hypot(c.x-eye.x,c.z-eye.z)>170;if(!far)for(const t of parts[c.type]){e.set(c.spin/t.r,(t.front?c.steer:0)+(t.s<0?Math.PI:0),0,'YXZ');if(t.s<0)e.x*=-1;q.setFromEuler(e);W.compose(p.set(t.x,t.r,t.z),q,s.set(t.w,t.r,t.r)).premultiply(M);wheels.setMatrixAt(w,W);wheels.geometry.attributes.aPaint.setXYZ(w++,1,1,1);}
    if(night>.2){beams.setMatrixAt(b++,M);const S=FLEET[c.type],fx=Math.sin(c.yaw),fz=Math.cos(c.yaw);for(const f of [1,-1])for(const o of c.type==='bike'?[0]:[-1,1]){const d=(S.len/2+.05)*f,a=o*S.wid*.36;dp.set([c.x+fx*d-fz*a,c.y+(f>0?.62:.8),c.z+fz*d+fx*a],g*3);const k=night*(f>0?.85:c.brake?.75:.3);dc.set(f>0?[k*.86,k*.95,k]:[k,k*.07,k*.04],g*3);g++;}}}
   for(const k in meshes){const m=meshes[k];m.count=Math.min(count,n[k]);m.visible=m.count>0;m.instanceMatrix.needsUpdate=true;m.geometry.attributes.aPaint.needsUpdate=m.geometry.attributes.aLamp.needsUpdate=true;}
   wheels.count=w;wheels.instanceMatrix.needsUpdate=true;wheels.geometry.attributes.aPaint.needsUpdate=true;beams.count=b;beams.instanceMatrix.needsUpdate=true;poolMat.opacity=night*.8;beams.visible=b>0;dots.setDrawRange(0,g);glare.visible=g>0;dots.attributes.position.needsUpdate=dots.attributes.color.needsUpdate=true;},
  dispose(){for(const m of [...Object.values(meshes),wheels,beams]){m.geometry.dispose();m.dispose();root.remove(m);}root.remove(glare);dots.dispose();for(const m of [mat,poolMat,glareMat])m.dispose();cone.dispose();spot.dispose();}};
}
