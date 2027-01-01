import {EDGE_DEPTH} from './edge-history.mjs';
// Estimate coverage of a binary local edge in a pixel square. The recent
// guide can narrow the range of possible edge locations. Only current-frame
// colours contribute to the output, including after camera motion.
export const EDGE_COVERAGE=`
uniform sampler2D tEdgeDepth,tLastEdge;
uniform mat4 edgeMatrix;
uniform vec2 depthFactors;
uniform float edgeHistory,edgeAim;
${EDGE_DEPTH}
vec3 codeColour(vec3 c){c=max(c,vec3(0.));return c/(vec3(.18)+c);}
float largest(vec3 v){return max(v.x,max(v.y,v.z));}
bool acrossEdge(vec2 u,vec2 offset,float centre,float scale){
 return (perception(texture2D(tScene,u+offset*px).rgb)-centre)*scale>.53;
}
// For an edge x+s*y=d aligned to a primary axis, integrate the portion
// of the pixel beyond d. Subtraction clips the far triangle to the square.
float edgeVolume(float d,float s){
 vec2 v=max(vec2(0.),.5*vec2(1.+s,1.-s)-d);
 return (v.x*v.x*v.x-v.y*v.y*v.y)/(6.*s);
}
float guidedCoverage(vec2 u,float rawDepth,float z,vec3 a,vec3 b,vec2 across,vec2 normal,float s,float lo,float hi,float guess){
 // Resolve the silhouette according to its nearer surface. Both halves
 // of a depth discontinuity need independent colour *and* depth support.
 float rawB=texture2D(tEdgeDepth,u+across*px).r;
 float zB=depthFactors.x/min(-1e-7,rawB*2.-1.+depthFactors.y);
 if(zB<2.6||zB>96.)return guess;
 vec4 pa=edgeMatrix*vec4(vec3(u,rawDepth)*2.-1.,1.);
 vec4 pb=edgeMatrix*vec4(vec3(u,rawB)*2.-1.,1.);
 vec4 p=zB<z?pb:pa;
 if(min(pa.w,pb.w)<=0.)return guess;
 vec2 centre=(p.xy/p.w*.5+.5)/px-.5;
 float move=length(centre+.5-u/px);
 if(move<.04||move>3.5||min(centre.x,centre.y)<1.||any(greaterThan(centre,1./px-2.)))return guess;
 vec2 cell=floor(centre),f=centre-cell;
 float other=0.,bound=hi-lo;
 vec2 expected=vec2(depthCode(z*pa.w),depthCode(zB*pb.w));
 float separation=largest(abs(a-b)),tolerance=clamp(.24*separation,.03,.075);
 if(separation<.125)return guess;
 for(int y=0;y<2;y++)for(int x=0;x<2;x++){
  vec2 at=vec2(float(x),float(y));
  vec4 h=texture2D(tLastEdge,(cell+at+.5)*px);
  // One mismatching sample is sufficient. Do not mix across a revealing
  // surface, a newly moving limb or two ambiguous colour plateaux.
  float da=largest(abs(h.rgb-a)),db=largest(abs(h.rgb-b));
  if(min(da,db)>tolerance||abs(da-db)<.52*separation)return guess;
  // Slightly over half a code, including RGBA8 quantisation.
  if(h.a<.001||abs(h.a-(db<da?expected.y:expected.x))>.0026)return guess;
  float d=dot(at-f,normal);
  if(db<da){hi=min(hi,d);other+=1.;}
  else lo=max(lo,d);
 }
 if(other<.5||other>3.5||hi-lo<.005||hi-lo>bound-.015)return guess;
 float t=(edgeVolume(lo,s)-edgeVolume(hi,s))/(hi-lo);
 float trust=.73*smoothstep(.04,.18,move)*(1.-smoothstep(2.,3.5,move));
 return guess+trust*clamp(t-guess,-.2,.2);
}
vec3 resolveCoverage(vec2 u,vec3 c,vec3 left,vec3 right,vec3 up,vec3 down,out float ratio){
 ratio=0.;
 vec4 y=vec4(perception(left),perception(right),perception(up),perception(down));
 vec3 raw=texture2D(tScene,u).rgb;
 float l=perception(raw);
 vec4 delta=abs(y-l);
 float span=max(max(delta.x,delta.y),max(delta.z,delta.w));
 if(span<.064)return c;
 vec4 mask=step(vec4(.59*span),delta);
 float cnt=dot(mask,vec4(1.));
 if(cnt<.5||cnt>2.5||mask.x*mask.y+mask.z*mask.w>.5)return c;
 float radius=length((u-.5)/px)*px.y,protectedRadius=mix(.055,.475,edgeAim);
 if(radius<protectedRadius)return c;
 float rawDepth=texture2D(tEdgeDepth,u).r;
 float z=depthFactors.x/min(-1e-7,rawDepth*2.-1.+depthFactors.y);
 if(z<1.65)return c;
 vec3 outer=(left*mask.x+right*mask.y+up*mask.z+down*mask.w)/cnt;
 float contrast=perception(outer)-l;
 if(abs(contrast)<.65*span)return c;
 float inv=1./contrast;
 vec4 miss=abs((y-l)*inv-mask);
 float confidence=(1.-smoothstep(.06,.25,max(max(miss.x,miss.y),max(miss.z,miss.w))))*smoothstep(.064,.19,span);
 if(confidence<.001)return c;
 vec2 axis=vec2(mask.y-mask.x,mask.z-mask.w);
 vec2 a=abs(axis.x)>.5?vec2(axis.x,0.):vec2(0.,axis.y);
 vec2 b=cnt>1.5?vec2(0.,axis.y):vec2(-a.y,a.x);
 // A one-pixel stroke is not a half-plane. Both colour plateaux
 // must continue for a second pixel across every detected step.
 if(!acrossEdge(u,2.*a,l,inv)||acrossEdge(u,-2.*a,l,inv))return c;
 if(cnt>1.5&&(!acrossEdge(u,2.*b,l,inv)||acrossEdge(u,-2.*b,l,inv)))return c;
 // Canonicalise rotations and reflections. A pair of probes two pixels
 // away distinguishes a diagonal from a shallow staircase or a corner.
 float s,weight,lo,hi;
 if(cnt<1.5){
  if(!acrossEdge(u,a+b,l,inv)||!acrossEdge(u,a-b,l,inv))return c;
  bool f=acrossEdge(u,2.*b,l,inv),r=acrossEdge(u,-2.*b,l,inv);
  if(f&&r)return c;
  if(f||r){
   if(r)b=-b;
   s=.27;lo=s;hi=2.*s;weight=.14;
  }else{
   // Long runs only qualify with the other side of the same step
   // continuing across the full span. Preserve straight strokes.
   f=acrossEdge(u,4.*b,l,inv);r=acrossEdge(u,-4.*b,l,inv);
   if(f==r)return c;
   if(r)b=-b;
   if(!acrossEdge(u,a-4.*b,l,inv)||!acrossEdge(u,a+4.*b,l,inv)||acrossEdge(u,4.*b-a,l,inv))return c;
   s=.11;lo=2.*s;hi=4.*s;weight=.19;
  }
 }else{
  if(!acrossEdge(u,a+b,l,inv)||acrossEdge(u,-a-b,l,inv))return c;
  bool f=acrossEdge(u,a-b,l,inv),r=acrossEdge(u,b-a,l,inv);
  if(f&&r)return c;
  if(r){vec2 tmp=a;a=b;b=tmp;}
  if(!f&&!r){
   bool x=acrossEdge(u,2.*a-b,l,inv),y2=acrossEdge(u,2.*b-a,l,inv);
   if(!x&&!y2)return c;
   if(x&&y2){s=1.;lo=0.;hi=1.;weight=.14;}
   else{
    if(!x){vec2 tmp=a;a=b;b=tmp;}
    s=.71;lo=2.*s-1.;hi=s;weight=.057;
   }
  }else{
   bool x=acrossEdge(u,a-2.*b,l,inv),y2=acrossEdge(u,2.*b-a,l,inv);
   if(x&&y2)return c;
   lo=0.;
   if(x){s=.27;hi=s;weight=.39;}
   else if(y2){s=.71;hi=1.-s;weight=.39;}
   else{s=.5;hi=s;weight=.23;}
  }
 }
 if(edgeHistory>.5&&z>2.6&&z<96.&&radius>.12&&u.y>.34&&span>.115&&confidence>.48){
  float corrected=guidedCoverage(u,rawDepth,z,codeColour(raw),codeColour(outer),a,a+s*b,s,lo,hi,weight);
  weight=mix(weight,corrected,smoothstep(.12,.17,radius)*smoothstep(.34,.42,u.y)*smoothstep(2.6,3.3,z)*(1.-smoothstep(80.,96.,z)));
 }
 confidence*=smoothstep(protectedRadius,protectedRadius+.03,radius)*smoothstep(1.65,2.1,z);
 ratio=weight*confidence*min(1.,1.4/max(.001,largest(max(raw,outer))));
 return c+(outer-raw)*ratio;
}`;
