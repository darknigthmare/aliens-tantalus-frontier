// A physical SPEE operations console, with counters read from the accepted command context.
// Enclosure dimensions and placement are project adaptations, not measurements of the film prop.
import {machineReady,buildMany} from './machine-models.mjs';

export function createSentryCommandView(T,console,own){
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=320;
 const ctx=canvas.getContext('2d'),texture=new T.CanvasTexture(canvas);
 texture.colorSpace=T.SRGBColorSpace;texture.wrapS=T.RepeatWrapping;
 const screen=new T.MeshBasicMaterial({map:texture,toneMapped:false});
 own.push(texture,screen);
 const p=console.prop,root=new T.Group();root.name=console.id;
 if(machineReady('ops_console'))root.add(buildMany('ops_console',[p],{slots:{screen}}));
 else{
  const body=new T.MeshStandardMaterial({color:0x474d4d,roughness:.7,metalness:.2});own.push(body);
  const g=new T.Group();g.position.set(p.x,p.y,p.z);g.rotation.y=p.yaw;root.add(g);
  const box=new T.Mesh(new T.BoxGeometry(1,1.5,.8),body);box.position.y=.75;g.add(box);
  const face=new T.Mesh(new T.PlaneGeometry(.84,.46),screen);face.position.set(0,1.2,.405);g.add(face);
 }
 let last='';
 function update(context){
  const readable=Boolean(context?.readable??context?.available),units=readable?context.units:[],key=JSON.stringify(units.map(q=>[q.id,q.rounds,q.enabled,q.state]));
  const signature=String(readable)+key;if(signature===last)return;last=signature;
  ctx.fillStyle='#04110c';ctx.fillRect(0,0,512,320);ctx.fillStyle='#9bfac0';ctx.font='bold 30px monospace';ctx.fillText('UA 571-C',28,42);
  ctx.font='23px monospace';
  if(!readable)ctx.fillText('LOCAL CONTROL',28,112);
  else if(!units.length)ctx.fillText('NO UNITS',28,112);
  else for(const [i,q] of units.slice(0,4).entries()){
   const y=88+i*53;ctx.fillStyle=q.enabled?'#9bfac0':'#d7ba68';ctx.fillText(`${q.id} ${String(q.rounds).padStart(3,'0')} / ${q.capacity}`,28,y);
   ctx.font='18px monospace';ctx.fillText(q.enabled?(q.rounds?'ARMED':'EMPTY'):'STANDBY',28,y+23);ctx.font='23px monospace';
  }
  ctx.fillStyle='rgba(0,0,0,.2)';for(let y=0;y<320;y+=4)ctx.fillRect(0,y,512,1);
  texture.needsUpdate=true;root.userData.units=units.map(q=>({id:q.id,rounds:q.rounds,enabled:q.enabled}));
 }
 update(null);return {root,update};
}
