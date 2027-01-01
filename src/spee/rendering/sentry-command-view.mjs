// Single hinged film terminal. Its support and metre dimensions remain SPEE
// adaptations; all four live counters stay in the native command panel.
import {machineReady,buildMany} from './machine-models.mjs';
import {drawSentryConfiguration} from './sentry-terminal-screen.mjs';

export function createSentryCommandView(T,console,own){
 const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=512;
 const ctx=canvas.getContext('2d'),texture=new T.CanvasTexture(canvas);
 texture.colorSpace=T.SRGBColorSpace;
 // The existing loader gives its screen surfaces a double-width CRT UV.
 texture.repeat.x=.5;
 const screen=new T.MeshBasicMaterial({map:texture,toneMapped:false});screen.name='sentry-film-configuration';
 const casing=new T.MeshStandardMaterial({vertexColors:true,color:0x252a2c,roughness:.72,metalness:.26}),rubber=new T.MeshStandardMaterial({vertexColors:true,color:0x0b0e0e,roughness:.9}),keys=new T.MeshStandardMaterial({vertexColors:true,color:0x171b1c,roughness:.7}),adapter=new T.MeshStandardMaterial({vertexColors:true,color:0x474d4d,roughness:.7,metalness:.2});
 own.push(texture,screen,casing,rubber,keys,adapter);
 const p=console.prop,root=new T.Group();root.name=console.id;
 if(machineReady('hh_sentry_terminal'))root.add(buildMany('hh_sentry_terminal',[p],{slots:{screen,casing,rubber,keycap:keys,adapter}}));
 else{
  const g=new T.Group();g.position.set(p.x,p.y,p.z);g.rotation.y=p.yaw;root.add(g);
  const box=(w,h,d,x,y,z,material)=>{const geo=new T.BoxGeometry(w,h,d);own.push(geo);const m=new T.Mesh(geo,material);m.position.set(x,y,z);g.add(m);return m;};
  box(.94,.88,.64,0,.44,0,adapter);box(.78,.08,.52,0,.96,.065,casing);
  const lid=box(.84,.645,.132,0,1.312,-.266,casing);lid.rotation.x=-Math.atan(.28);
  box(.84,.10,.18,0,1.055,-.125,casing);
  const geo=new T.PlaneGeometry(.60,.30);own.push(geo);const face=new T.Mesh(geo,screen);face.position.set(0,1.386,-.190);face.rotation.x=-Math.atan(.28);g.add(face);
  // The fallback quad has ordinary UVs rather than the loader's double CRT UV.
  const uv=geo.attributes.uv;for(let i=0;i<uv.count;i++)uv.setX(i,uv.getX(i)*2);
 }
 root.userData.model=machineReady('hh_sentry_terminal')?'hh_sentry_terminal':'fallback';
 let last='';
 function update(context){
  const readable=Boolean(context?.readable??context?.available),units=readable?context.units:[],key=JSON.stringify(units.map(q=>[q.id,q.rounds,q.enabled,q.state]));
  const signature=String(readable)+key;if(signature===last)return;last=signature;
  drawSentryConfiguration(ctx,units[0]??null);
  texture.needsUpdate=true;root.userData.units=units.map(q=>({id:q.id,rounds:q.rounds,enabled:q.enabled,state:q.state}));
  root.userData.readable=readable;root.userData.displayedUnitId=units[0]?.id??null;
 }
 update(null);return {root,update};
}
