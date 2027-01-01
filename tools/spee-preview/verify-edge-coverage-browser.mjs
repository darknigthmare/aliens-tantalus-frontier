// WebGL2 scene in a local test page. Route every import to this workspace.
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/edge-tests');await mkdir(output,{recursive:true});
const balanced='5,12,23,31,37,45,57,74,89,113,135,157';
const chart=process.env.ANGLES??balanced;
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true,
 args:['--disable-dev-shm-usage','--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const errors=[];
try{
 const page=await browser.newPage({viewport:{width:256,height:144}});
 page.on('pageerror',e=>{errors.push(String(e));console.error(e);});
 page.on('console',e=>{if(e.type()==='error'){errors.push(e.text());console.error(e.text());}});
 const dir=fileURLToPath(new URL('../../src/spee/rendering/',import.meta.url));
 const three=fileURLToPath(new URL('./node_modules/three/build/',import.meta.url));
 const files=new Map([['/three.module.js',three+'three.module.js'],['/three.core.js',three+'three.core.js'],
  ...['post','edge-history','edge-coverage','atmosphere','atmospheric-light'].map(n=>['/'+n+'.mjs',dir+n+'.mjs'])]);
 await page.route('**/*',r=>{
  const id=new URL(r.request().url()).pathname;
  if(id==='/')return r.fulfill({contentType:'text/html',body:'<!doctype html><canvas></canvas>'});
  const path=files.get(id);return r.fulfill(path?{contentType:'application/javascript',path}:{status:204});
 });
 await page.goto('http://127.0.0.1:5205/');
 const result=await page.evaluate(async opts=>{
  const [T,{createImageChain}]=await Promise.all([import('/three.module.js'),import('/post.mjs')]);
  const W=opts.width,H=opts.height,r=new T.WebGLRenderer({canvas:document.querySelector('canvas'),antialias:false,preserveDrawingBuffer:true});
  r.setSize(W,H,false);r.info.autoReset=false;
  const gl=r.getContext(),world=new T.Scene(),eye=new T.PerspectiveCamera(90,W/H,.035,900);
  const formats=[gl.RGBA16F,gl.DEPTH_COMPONENT24].map(t=>Array.from(gl.getInternalformatParameter(gl.RENDERBUFFER,t,gl.SAMPLES)));
  const samples=Math.max(0,...formats[0].filter(n=>n<=4&&formats[1].includes(n)));
  const modes=['off','legacy','spatial','guide'];if(samples)modes.push('native');
  const filters=Object.fromEntries([...modes,'ideal'].map(id=>{
   const q=createImageChain(T,r,{ao:false,fog:false,bloom:false,samples:id==='native'?samples:0,temporal:false,coverage:['guide','spatial'].includes(id)});
   q.setSize(W,H);return [id,q];
  }));
  const target=new T.ShaderMaterial({toneMapped:false,depthTest:true,depthWrite:true,
   vertexShader:'varying vec2 world;void main(){world=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec2 world;
    uniform vec2 angle;
    uniform float unit,phase,ideal,soft,textMode,stain;
    void main(){
     vec2 p=world/unit;
     float s=min(abs(angle.x),abs(angle.y));
     float d=abs(mod(dot(p,angle)+phase,17.92)-8.96)-4.48;
     float h=abs(d),coverage=h<.5*(1.-s)?.5-h:pow(max(0.,.5*(1.+s)-h),2.)/max(2.*s,.00001);
     float k=ideal>.5?(d>0.?1.-coverage:coverage):step(0.,d);
     if(textMode>.5){
      vec2 t=mod(floor(gl_FragCoord.xy),vec2(32.,18.));
      bool side=t.y>=3.&&t.y<=14.;
      bool h=side&&((t.x==3.||t.x==11.)||(t.y==8.&&t.x>3.&&t.x<11.));
      bool e=side&&(t.x==18.||((t.y==3.||t.y==14.||t.y==8.)&&t.x>18.&&t.x<27.));
      k=h||e?1.:0.;
     }
     gl_FragColor=vec4(mix(vec3(.022,.035,.037),mix(vec3(.49,.57,.53)+stain*vec3(.015,-.009,.013),vec3(.035,.045,.047),soft),k),1.);
    }`,
   uniforms:{angle:{value:new T.Vector2()},unit:{value:1},phase:{value:0},ideal:{value:0},soft:{value:0},textMode:{value:0},stain:{value:0}}});
  const plate=new T.Mesh(new T.PlaneGeometry(90,60),target);world.add(plate);const u=target.uniforms;
  // Geometry, not a threshold in a fragment, drives the actual coverage
  // samples. The ideal image integrates each square pixel analytically.
  const mat=new T.ShaderMaterial({vertexColors:true,toneMapped:false,
   vertexShader:'varying vec3 tint;void main(){tint=color;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'varying vec3 tint;void main(){gl_FragColor=vec4(tint,1.);}'});
  const backing=new T.Mesh(new T.PlaneGeometry(90,60),new T.ShaderMaterial({
   toneMapped:false,vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'void main(){gl_FragColor=vec4(.022,.035,.037,1.);}'
  }));
  backing.position.z=-9;world.add(backing);let strips=null;
  function geometry(angle){
   if(strips){world.remove(strips);strips.geometry.dispose();}
   const rad=angle*Math.PI/180,unit=10/H;
   const norm=new T.Vector2(Math.cos(rad),Math.sin(rad));
   norm.divideScalar(Math.max(Math.abs(norm.x),Math.abs(norm.y)));
   const {x:a,y:b}=norm,k=unit/norm.lengthSq(),pos=[],colour=[],indices=[];
   const n=Math.ceil((W+H)*.5/8.96)+6;
   for(let i=-n;i<=n;i++){
    if(opts.relief&&i%2!==0)continue;
    const j=pos.length/3,ink=i%2===0?[.49,.57,.53]:[.022,.035,.037];
    for(const [side,y]of [[-.5,-W-H],[.5,-W-H],[.5,W+H],[-.5,W+H]]){
     const x=(i+side)*8.96-.173;
     pos.push((a*x-b*y)*k,(b*x+a*y)*k,-5);colour.push(...ink);
    }
    indices.push(j,j+1,j+2,j,j+2,j+3);
   }
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
   geo.setAttribute('color',new T.Float32BufferAttribute(colour,3));geo.setIndex(indices);
   strips=new T.Mesh(geo,mat);world.add(strips);
  }
  const photos={},rows=[];let failures=0;
  const clock=gl.getExtension('EXT_disjoint_timer_query_webgl2'),warm=new Uint8Array(4),timings=[];
  let measuring=false;
  function read(mode,angle,k,change='normal',picture=false){
   const q=filters[mode],step=angle*Math.PI/180,div=Math.max(Math.abs(Math.cos(step)),Math.abs(Math.sin(step)));
   u.angle.value.set(Math.cos(step)/div,Math.sin(step)/div);
   const last=k===3,near=change==='arm',calm=change==='calm';
   strips.visible=(change==='normal'||change==='moving-edge')&&mode!=='ideal';plate.visible=!strips.visible;
   backing.visible=opts.relief&&strips.visible;
   strips.position.x=change==='moving-edge'&&last ? 54/H : 0;
   const z=near?1.3:change==='exposed'&&last?7:change==='hidden'&&last?3.5:change==='replaced'&&last?5.2:5,unit=z*2/H;
   plate.position.z=-z;u.unit.value=unit;u.ideal.value=+(mode==='ideal');u.phase.value=(change==='move'&&last?5.76:['similar','arm'].includes(change)?k*.47:0)+.173;
   if((change==='slide'||change==='tinted')&&last)u.phase.value+=.22;
   u.stain.value=+(change==='tinted'&&!last);
   u.soft.value=+(change==='similar');u.textMode.value=+(change==='letters');
   const pan=change==='fixed'?0:change==='warp'&&last?35:k;
   eye.position.set(pan*.37*unit,pan*-.27*unit,0);
   eye.updateMatrixWorld(true);
   const id=change==='token'&&last?plate:world;
   r.info.reset();
   const query=measuring&&clock?gl.createQuery():null;
   if(query)gl.beginQuery(clock.TIME_ELAPSED_EXT,query);
   const started=performance.now();
   q.render(world,eye,{token:id,edgeAA:!['off','ideal'].includes(mode),trackEdges:mode==='guide',aim:change==='aim',time:k/60,quality:change==='pressure'?1:0,calm});
   if(measuring){
    const submitted=performance.now();
    if(query)gl.endQuery(clock.TIME_ELAPSED_EXT);
    gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,warm);
    const done=performance.now();
    const {calls,triangles}=r.info.render;
    if(gl.getError()!==0||gl.isContextLost())failures++;
    return {query,mode,k,ms:done-started,submit:submitted-started,deviceMs:null,
     memory:{...r.info.memory},heap:performance.memory?.usedJSHeapSize??null,calls,triangles,guide:q.stats().coverage};
   }
   const bytes=new Uint8Array(W*H*4);
   gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,bytes);
   if(picture)photos[mode]=r.domElement.toDataURL('image/png').split(',')[1];
   const error=gl.getError();if(error!==0||gl.isContextLost())failures++;
   return {bytes,calls:r.info.render.calls,stats:q.stats().coverage};
  }
  function count(a,b,region=0,c=null,d0=null){
   let pixels=0,changed=0,sum=0,square=0,peak=0;
   for(let j=0;j<H;j++)for(let i=0;i<W;i++){
    const d=Math.hypot(i+.5-W*.5,j+.5-H*.5)/H;
    if(region===1&&(d<.14||j/H<.35||j<3||j>=H-3||i<3||i>=W-3))continue;
    if(region===2&&(d>.05))continue;
    const k=4*(i+j*W);
    let different=false;
    for(let i=0;i<3;i++){
     const x=Math.abs(a.bytes[k+i]-b.bytes[k+i]-(c?c.bytes[k+i]-d0.bytes[k+i]:0));
     sum+=x;square+=x*x;peak=Math.max(x,peak);if(x)different=true;
    }
    if(different)changed++;pixels++;
   }
   return {pixels,changed,mae:sum/(3*pixels),mse:square/(3*pixels),peak};
  }
  const scores={},full={},motion={};
  // Subtract the analytical temporal difference before measuring the
  // remaining frame-to-frame error. A moving edge itself is not a defect.
  for(const angle of opts.angles){
   geometry(angle);
   Object.values(filters).forEach(f=>f.reset());
   let previous;
   for(let k=0;k<opts.frames;k++){
    const chart=Object.fromEntries(Object.keys(filters).map(name=>[name,read(name,angle,k,'normal',k===3&&angle===23)]));
    if(k<2){previous=chart;continue;}
    const frame=Object.fromEntries(modes.map(id=>[id,count(chart[id],chart.ideal)]));
    const delta=Object.fromEntries(modes.map(id=>[id,count(chart[id],chart.ideal,0,previous[id],previous.ideal)]));
    previous=chart;
    const raw=Object.fromEntries(modes.map(id=>[id,count(chart[id],chart.ideal,1)]));
    rows.push({angle,k,raw,frame,delta,change:count(chart.spatial,chart.guide),stats:chart.guide.stats,centre:count(chart.off,chart.guide,2)});
   }
  }
  for(const [summary,key]of [[scores,'raw'],[full,'frame'],[motion,'delta']])for(const id of modes){
   summary[id]={};
   for(const stat of ['mse','mae'])summary[id][stat]=rows.reduce((s,x)=>s+x[key][id][stat],0)/rows.length;
   summary[id].peak=Math.max(...rows.map(x=>x[key][id].peak));
  }
  const cases={};
  for(const change of opts.cases){
   Object.values(filters).forEach(f=>f.reset());
   geometry(23);
   for(let k=0;k<4;k++){
    const a=read('spatial',23,k,change),b=read('guide',23,k,change);
    if(k===3)cases[change]={...count(a,b),stats:b.stats,calls:b.calls,unfiltered:count(read('off',23,k,change),b)};
   }
  }
  // A deliberate ambiguity. A sliding edge can be indistinguishable from
  // a slightly different sample phase of an otherwise fixed surface.
  // Change only its prior tint. No previous colour should reach the output.
  const trials={};
  for(const name of ['slide','tinted']){
   filters.guide.reset();
   for(let k=0;k<4;k++)trials[name]=read('guide',23,k,name);
  }
  const moving=read('spatial',23,3,'slide');
  const ambiguity={colour:count(trials.slide,trials.tinted),weight:count(moving,trials.slide)};
  const dev=gl.getExtension('WEBGL_debug_renderer_info');
  const config={scene:opts.relief?'bars-in-front-23deg':'stripe-geometry-23deg',hardware:dev?gl.getParameter(dev.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER),
   resolution:[W,H],settings:{calm:false,guide:'optional',samples,warmup:opts.warmup,steps:opts.steps,trials:opts.trials},
   build_mode:'Three r'+T.REVISION+' / WebGL2 module',camera_path:'pan-x37-y27-v1',seed:2183};
  async function collect(o){
   const q=o.query;delete o.query;
   if(!q)return;
   for(let i=0;i<32&&!gl.getQueryParameter(q,gl.QUERY_RESULT_AVAILABLE);i++)await new Promise(yes=>setTimeout(yes,2));
   if(gl.getQueryParameter(q,gl.QUERY_RESULT_AVAILABLE)&&!gl.getParameter(clock.GPU_DISJOINT_EXT))o.deviceMs=gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6;
   gl.deleteQuery(q);
  }
  if(opts.timings){
   geometry(23);measuring=true;
   const targets=modes.filter(n=>n!=='off');
   for(let trial=0;trial<opts.trials;trial++){
    Object.values(filters).forEach(f=>f.reset());
    for(let k=0;k<opts.steps+opts.warmup;k++){
     const set=(k+trial)%2?[...targets].reverse():targets;
     const a=set.map(id=>read(id,23,k));
     for(const o of a){
      await collect(o);
      if(k>=opts.warmup)timings.push({trial,...o});
     }
    }
   }
  }
  const total=r.info.memory.textures;
  Object.values(filters).forEach(f=>f.dispose());
  strips.geometry.dispose();mat.dispose();plate.geometry.dispose();target.dispose();backing.geometry.dispose();backing.material.dispose();
  const after=r.info.memory.textures;
  const programs=(r.info.programs??[]).filter(p=>p.diagnostics?.runnable===false).length;
  r.dispose();
  return {rows,photos,scores,full,motion,ambiguity,cases,failures,total,after,programs,samples,timings,config};
 },{relief:!!process.env.RELIEF,angles:chart.split(',').map(Number),width:+(process.env.WIDTH??256),height:+(process.env.HEIGHT??144),
    timings:!!process.env.TIMINGS,trials:+(process.env.TRIALS??3),warmup:+(process.env.WARMUP??3),steps:+(process.env.STEPS??10),frames:+(process.env.FRAMES??6),cases:(process.env.CASES??'arm,aim,calm,exposed,hidden,move,similar,letters,fixed,warp,token,pressure,moving-edge,replaced').split(',')});
 for(const [name,data] of Object.entries(result.photos))await writeFile(resolve(output,name+'.png'),Buffer.from(data,'base64'));
 delete result.photos;
 await writeFile(resolve(output,'result.json'),JSON.stringify(result,null,2));
 for(const id of new Set(result.timings.map(x=>x.mode))){
  const rows=result.timings.filter(x=>x.mode===id);
  await writeFile(resolve(output,id+'.json'),JSON.stringify({config:result.config,frame_ms:rows.map(x=>x.ms)},null,2));
  if(id==='guide')assert.ok(rows.every(o=>o.guide.active));
 }
 console.log(result.full,result.motion,'textures',result.total,result.after);
 assert.equal(result.after,0);
 assert.equal(result.ambiguity.colour.changed,0);
 assert.ok(result.ambiguity.weight.changed>0);
 assert.ok(result.rows.every(row=>!row.centre.changed));
 for(const [name,v]of Object.entries(result.cases)){
  assert.equal(v.changed,0,name);
  if(['arm','letters','similar'].includes(name))assert.equal(v.unfiltered.changed,0,name);
 }
 if(chart===balanced){
  assert.ok(result.rows.some(row=>row.change.changed>0));
  assert.ok(result.full.spatial.mse<result.full.legacy.mse);
  assert.ok(result.full.guide.mse<result.full.spatial.mse);
  assert.ok(result.motion.guide.mse<result.motion.spatial.mse);
 }
 assert.deepEqual(errors,[]);assert.equal(result.failures,0);assert.equal(result.programs,0);
}finally{await browser.close();}
