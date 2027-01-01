// Isolate direct PBR cost in a controlled material scene. Actual Vesta
// fixtures. All three variants remain resident and take turns going first.
import {createHubSite} from '../../src/spee/game/site.mjs';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
const output=resolve(process.argv[2]??'.qa/spee-cluster-material');await mkdir(output,{recursive:true});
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
  ...['lamp-cells','clustered-material','clustered-lamps'].map(n=>['/'+n+'.mjs',dir+n+'.mjs'])]);
 await page.route('**/*',r=>{
  const id=new URL(r.request().url()).pathname;
  if(id==='/')return r.fulfill({contentType:'text/html',body:'<!doctype html><canvas></canvas>'});
  const path=files.get(id);return r.fulfill(path?{contentType:'application/javascript',path}:{status:204});
 });
 await page.goto('http://127.0.0.1:5205/');

 const scene=createHubSite('C'),seed=2183,width=+(process.env.WIDTH??384),height=+(process.env.HEIGHT??216);
 const trials=+(process.env.TRIALS??3),frames=+(process.env.FRAMES??10);
 const data=await page.evaluate(async({site,width:W,height:H,trials,frames})=>{
  const [T,{createRoomLights},{lampIndices,buildLampCells}]=await Promise.all([
   import('/three.module.js'),import('/clustered-lamps.mjs'),import('/lamp-cells.mjs')]);
  const r=new T.WebGLRenderer({canvas:document.querySelector('canvas'),antialias:false,preserveDrawingBuffer:true});
  r.setSize(W,H,false);r.info.autoReset=false;
  const gl=r.getContext(),clock=gl.getExtension('EXT_disjoint_timer_query_webgl2'),dev=gl.getExtension('WEBGL_debug_renderer_info');
  const eye=new T.PerspectiveCamera(76,W/H,.035,900),tone=0xe8f1f4,keys=['pool','cells','reference'];
  const grid=buildLampCells(site.lamps),samples={total:0,averagePacket:0,averageInReach:0};
  for(let z=0;z<44;z+=.25)for(let x=-15;x<25;x+=.25){
   const ids=lampIndices(grid,{x,y:0,z});
   samples.total++;samples.averagePacket+=ids.length;
   for(const i of ids){
    const l=site.lamps[i];
    if((l.x-x)**2+(l.y-.35)**2+(l.z-z)**2<17**2)samples.averageInReach++;
   }
  }
  samples.averagePacket/=samples.total;samples.averageInReach/=samples.total;
  const make=mode=>{
   const scene=new T.Scene(),pool=Array.from({length:7},()=>new T.PointLight(tone,0,17,1.7));scene.add(...pool);
   const lamps=mode==='reference'?site.lamps.map(l=>{
    const point=new T.PointLight(tone,0,17,1.7);point.position.set(l.x,l.y-.35,l.z);scene.add(point);return point;
   }):null;
   const control=createRoomLights(T,scene,r,site,pool,{tone,lived:true});
   const cell=mode==='cells';
   if(cell)control.enable(true);
   const deck=new T.MeshStandardMaterial({color:0x727d84,roughness:.43,metalness:.36});
   const ceram=new T.MeshPhysicalMaterial({color:0xa0aa8c,roughness:.24,metalness:.55,clearcoat:.65});
   const shield=new T.MeshPhysicalMaterial({color:0xa2c8e3,roughness:.13,transparent:true,opacity:.32,clearcoat:1});
   if(cell)for(const m of [deck,ceram,shield]){
    m.onBeforeCompile=s=>control.patch(s);m.customProgramCacheKey=()=>':cells';
   }
   const floor=new T.Mesh(new T.PlaneGeometry(40,44),deck);
   floor.rotation.x=-Math.PI*.5;floor.position.set(5,0,22);scene.add(floor);
   const balls=new T.InstancedMesh(new T.SphereGeometry(1.42,24,16),ceram,24);
   for(let j=0;j<4;j++)for(let i=0;i<6;i++)balls.setMatrixAt(i+j*6,new T.Matrix4().makeTranslation(-10+i*6,1.42,5+j*10));
   scene.add(balls);
   const glass=new T.Mesh(new T.SphereGeometry(1.7,34,26),shield);glass.position.set(8,1.42,25);scene.add(glass);
   return {
    render(step){
     const x=5+4*Math.sin(step*.5),z=18+step*.36,alarm=step%2,dark=step%5===4;
     eye.position.set(x,7,z-7);eye.lookAt(5,0,z+4);
     control.update(eye.position,{alarm,dark},step/60);
     if(lamps){
      pool.forEach(l=>{l.layers.mask=0;});
      // Independently compute the 19 authoritative per-source drives.
      lamps.forEach((point,i)=>{
       const l=site.lamps[i];
       point.intensity=34*1.7*Math.max(0,1-Math.hypot(l.x-eye.position.x,l.z-eye.position.z)/34)*(dark?.05:1);
       point.color.set(alarm&&i%2?0xff3b22:tone);
      });
     }
     r.render(scene,eye);
    },
    free(){
     control.dispose();
     for(const m of [floor,balls,glass]){m.geometry.dispose();m.material.dispose();m.dispose?.();}
    }
   };
  };
  const views=Object.fromEntries(keys.map(k=>[k,make(k)]));
  const read=()=>{const p=new Uint8Array(W*H*4);gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,p);return p;};
  const shots={},captures=[];
  for(const step of [0,1,4,7]){
   const colors={};
   for(const k of keys){
    views[k].render(step);colors[k]=read();
    if(step===1)shots[k]=r.domElement.toDataURL('image/png').split(',')[1];
   }
   for(const k of ['pool','cells']){
    const a=colors[k],b=colors.reference;let peak=0,large=0,error=0,energy=0;
    for(let i=0;i<a.length;i+=4){
     const gap=[0,1,2].map(j=>Math.abs(a[i+j]-b[i+j])),m=Math.max(...gap);
     peak=Math.max(peak,m);if(m>3)large++;error+=gap[0]+gap[1]+gap[2];energy+=a[i]+a[i+1]+a[i+2];
    }
    captures.push({k,step,peak,large,mae:error/(W*H*3),energy});
   }
  }
  const timings=[],sync=new Uint8Array(4),flush=()=>gl.readPixels(1,1,1,1,gl.RGBA,gl.UNSIGNED_BYTE,sync);
  for(let trial=0;trial<trials;trial++)for(let step=0;step<frames;step++){
   const now={},timers=[];
   for(let i=0;i<keys.length;i++){
    const mode=keys[(i+trial+step)%keys.length];
    r.info.reset();
    if(clock){const timer=gl.createQuery();gl.beginQuery(clock.TIME_ELAPSED_EXT,timer);timers.push([mode,timer]);}
    const a=performance.now();views[mode].render(step);const b=performance.now();
    if(clock)gl.endQuery(clock.TIME_ELAPSED_EXT);
    flush();const c=performance.now();
    now[mode]={ms:c-a,submit:b-a,deviceMs:null,heap:performance.memory?.usedJSHeapSize??null,
     calls:r.info.render.calls,triangles:r.info.render.triangles};
   }
   for(const [mode,timer]of timers){
    for(let i=0;i<32&&!gl.getQueryParameter(timer,gl.QUERY_RESULT_AVAILABLE);i++)await new Promise(yes=>setTimeout(yes,2));
    if(gl.getQueryParameter(timer,gl.QUERY_RESULT_AVAILABLE)&&!gl.getParameter(clock.GPU_DISJOINT_EXT))now[mode].deviceMs=gl.getQueryParameter(timer,gl.QUERY_RESULT)/1e6;
    gl.deleteQuery(timer);
   }
   timings.push({trial,step,...now});
  }
  const hardware=dev?gl.getParameter(dev.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER);
  const memory={...r.info.memory};
  for(const v of Object.values(views))v.free();
  const after={...r.info.memory},error=gl.getError();r.dispose();
  return {shots,captures,timings,samples,hardware,memory,after,error};
 },{site:{lamps:scene.lamps,indoor:true,height:scene.height},width,height,trials,frames});
 const {shots,...result}=data;
 const config={scene:'VESTA-6 C, sampled PBR floor, glass and instanced clearcoat',hardware:data.hardware,resolution:[width,height],
  build_mode:'Three r180 modules, SwiftShader WebGL 2',
  camera_path:'x=5+4sin(.5i) y=7 z=11+.36i aim at 5 0 z+11',seed,settings:{trials,frames,calm:true,antialias:false,post:false,warmup:4}};
 await writeFile(resolve(output,'controls.json'),JSON.stringify({result,config,errors},null,2));
 for(const [name,img]of Object.entries(shots)){
  await writeFile(resolve(output,name+'.png'),Buffer.from(img,'base64'));
  const timings=data.timings.map(t=>t[name]);
  await writeFile(resolve(output,name+'.json'),JSON.stringify({config,frame_ms:timings.map(t=>t.ms),timings},null,2));
 }
 console.table(data.captures);console.log(data.samples,data.hardware);
 assert.deepEqual(errors,[]);assert.equal(data.error,0);
 assert.equal(data.after.textures,0);assert.equal(data.after.geometries,0);
 for(const row of data.captures){
  assert.ok(row.energy>width*height);
  if(row.k==='cells')assert.ok(row.large<width*height*.0005&&row.mae<.02,JSON.stringify(row));
 }
}finally{await browser.close();}
