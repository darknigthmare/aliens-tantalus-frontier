// A slow visual frame never changes the simulation time step. React to a run
// of sustained misses and require much longer headroom before restoring work.
const dpi=[.8,1.25,2],ratio=[1,1,.88,.76,.645,.53];
const limit=n=>Math.max(0,Math.min(2,Math.floor(Number(n)||0)));
const percentile=(v,p)=>[...v].sort((a,b)=>a-b)[Math.min(v.length-1,Math.floor(v.length*p))]??null;
export function frameProfile(level,device=1,pressure=0){
 const q=limit(level),step=Math.min(5,Math.max(0,pressure|0)),cap=Math.min(dpi[q],Math.max(.5,device||1));
 const scale=q?ratio[step]:[1,.9,.82,.75,.7,.65][step];
 const dpr=Math.min(cap,Math.max(.6,Math.round(cap*scale*100)/100));
 return {pressure:step,dpr,cap,post:Math.min(4,step),sharpness:Math.max(0,(1-dpr/cap)*.72),mirror:step<4,materials:q>0&&step<5};
}
export function createFrameBudget(){
 let hz=0,level=0,device=1,pressure=0,profile=frameProfile(0);
 let ms=[],cpu=[],gpu=[],cool=0,slow=0,spare=0,changes=0,last=null,age=0;
 function clear(){ms=[];cpu=[];gpu=[];slow=spare=0;}
 function configure(quality,dpr,target){
  const next=target===60?60:target===30||target===true?30:0;
  if(level!==limit(quality)||dpr!==device||next!==hz){
   level=limit(quality);device=dpr;hz=next;pressure=0;
   profile=frameProfile(level,device,pressure);cool=0;last=null;clear();
  }
  return profile;
 }
 function observe(dt,host,render){
  if(!(dt>0)||!Number.isFinite(dt))return profile;
  const t=Math.min(dt,250);age+=t;cool=Math.max(0,cool-t);
  ms.push(t);if(Number.isFinite(host)&&host>=0)cpu.push(host);
  if(Number.isFinite(render)&&render>0)gpu.push(render);
  if(ms.length<32)return profile;
  const med=percentile(ms,.5),p90=percentile(ms,.9),cpuMs=percentile(cpu,.5),gpuMs=percentile(gpu,.5);
  ms=[];cpu=[];gpu=[];
  const budget=1000/(hz||30);
  const load=gpuMs==null?'unknown':cpuMs!=null&&cpuMs>Math.max(budget,gpuMs*1.35)?'cpu':gpuMs>budget*.92?'gpu':'mixed';
  last={medianMs:med,p90Ms:p90,cpuSubmitMs:cpuMs,gpuMs,load,age};
  if(!hz||cool)return profile;
  const over=med>budget*1.14||p90>budget*1.4&&med>budget*1.045;
  const headroom=med<=budget*1.025&&p90<budget*1.095&&
   (gpuMs==null?med<budget*.90:gpuMs<budget*.7)&&(cpuMs==null||cpuMs<budget*.79);
  slow=over?slow+1:0;spare=headroom?spare+1:0;
  // Pixel work cannot remove a measured CPU bottleneck. Retain the native
  // resolution there and reduce expensive passes before changing resolution.
  if(slow>=2&&pressure<(load==='cpu'?1:5)){
   pressure++;changes++;cool=2300;clear();
  }else if(spare>=6&&pressure>0){
   pressure--;changes++;cool=5100;clear();
  }else return profile;
  profile=frameProfile(level,device,pressure);return profile;
 }
 return {observe,configure,clear,get current(){return profile;},stats:()=>({target:hz,changes,level,...profile,...last})};
}
export function imageCapabilities(renderer,quality){
 const q=limit(quality);
 if(!q)return {hdr:false,samples:0,reason:'low'};
 const gl=renderer.getContext();
 if(!gl?.getExtension?.('EXT_color_buffer_float')&&!gl?.getExtension?.('EXT_color_buffer_half_float'))return {hdr:false,samples:0,reason:'no-float-colour'};
 const types=[gl.RGBA16F,gl.DEPTH_COMPONENT24];
 const formats=types.map(t=>Array.from(gl.getInternalformatParameter(gl.RENDERBUFFER,t,gl.SAMPLES)??[]));
 const budget=q>1?4:2;
 // WebGL can silently round a request for two samples up to four.
 const samples=Math.max(0,...formats[0].filter(n=>n<=budget&&formats[1].includes(n)));
 return {hdr:true,samples,reason:null};
}
export function createGpuClock(renderer){
 const gl=renderer.getContext();
 let ext=gl.getExtension('EXT_disjoint_timer_query_webgl2'),current=null,i=0;
 const queue=[];
 function release(){
  if(current){gl.endQuery(ext.TIME_ELAPSED_EXT);gl.deleteQuery(current);current=null;}
  while(queue.length)gl.deleteQuery(queue.pop());
 }
 function poll(){
  if(!ext||!queue.length||gl.isContextLost())return null;
  if(gl.getParameter(ext.GPU_DISJOINT_EXT)){release();return null;}
  let ms=null;
  while(queue.length&&gl.getQueryParameter(queue[0],gl.QUERY_RESULT_AVAILABLE)){
   const q=queue.shift(),value=gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6;
   if(Number.isFinite(value)&&value>0)ms=value;
   gl.deleteQuery(q);
  }
  return ms;
 }
 function start(){
  if(!ext||current||(++i%12)!==0||queue.length>=3||gl.isContextLost())return;
  if(gl.getQuery(ext.TIME_ELAPSED_EXT,gl.CURRENT_QUERY))return;
  current=gl.createQuery();if(current)gl.beginQuery(ext.TIME_ELAPSED_EXT,current);
 }
 function end(){
  if(!current)return;
  gl.endQuery(ext.TIME_ELAPSED_EXT);queue.push(current);current=null;
 }
 function reset(){current=null;queue.length=0;ext=gl.getExtension('EXT_disjoint_timer_query_webgl2');}
 return {start,end,poll,reset,dispose:release};
}

// Prefer native samples when the HDR and depth targets agree. The spatial
// fallback uses a single colour pass and has no history or motion vectors.
export function edgePolicy(capabilities,mode='auto',pressure=0){
 if(!capabilities.hdr)return {samples:0,edge:false};
 // The optional two-frame edge estimate yields its guide first, then its
 // extra neighbourhood taps. Native MSAA and Automatic remain unchanged.
 if(mode==='coverage')return pressure<2?{samples:0,edge:true,coverage:true}:{samples:0,edge:pressure<4};
 const allowed=mode!=='off'&&mode!=='edge'&&(mode==='native'||pressure<2);
 const samples=allowed?capabilities.samples:0;
 return {samples,edge:!samples&&mode!=='off'&&(mode!=='auto'||pressure<4)};
}
