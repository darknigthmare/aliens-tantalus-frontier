// V216 — The fall from orbit seen from the seat: the world swells, the air lights up, the clouds come up and close over the glass.
import {sky,lens,clear} from './orbit-view.mjs';
import {createEntryAir} from './nearby-air.mjs';
import {buildCockpit} from './approach-view.mjs';
import {rng} from '../game/site.mjs';
import {SOL,worldOf} from '../game/sol.mjs';
const ease=(k,a,b)=>{const t=Math.max(0,Math.min(1,(k-a)/(b-a)));return t*t*(3-2*t);};
export function createEntryView(T,scene,camera,entry,{worldId,fov=75,haze=0x9fb0ba,site=null}={}){
 const restore=lens(scene,camera,fov),root=new T.Group();scene.add(root);scene.background=new T.Color(0x010204);scene.environmentIntensity=.45;const w=worldOf(worldId),R=1500,air=sky(T,root,w.color,(w.x*7+w.y*3)%23,{earth:worldId===SOL?{site,face:[0,Math.cos(.42),Math.sin(.42)]}:null,planet:[0,0,0],radius:R,gas:w.sky==='gas'}),own=[],keep=m=>{own.push(m);return m;};
 // Fire: three sleeves of streaked light sliding back along the hull, each at its own pace.
 const weave=seed=>{const c=document.createElement('canvas');c.width=512;c.height=256;const x=c.getContext('2d'),r=rng('plasma'+seed);x.fillStyle='#000';x.fillRect(0,0,512,256);x.globalCompositeOperation='lighter';for(let i=0;i<330;i++){const X=r()*512,L=50+r()*170,Y=r()*256,W=1+r()*r()*13,g=x.createLinearGradient(0,Y,0,Y+L);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.3,`rgba(255,${62+r()*88|0},${10+r()*34|0},${.06+r()*.2})`);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;for(const d of [0,-256])for(const e of [0,-512])x.fillRect(X+e,Y+d,W,L);}const t=keep(new T.CanvasTexture(c));t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(2,1);return t;};
 const seat=new T.Group();camera.add(seat);const fire=[[2.6,9,1.5],[3.6,13,1],[5.2,18,.6]].map(([rad,len,speed],i)=>{const m=keep(new T.MeshBasicMaterial({map:weave(i),transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,side:T.BackSide,fog:false})),o=new T.Mesh(new T.CylinderGeometry(rad*.35,rad,len,48,1,true).rotateX(Math.PI/2).rotateZ(i),m);const pos=o.geometry.attributes.position,col=new Float32Array(pos.count*3);for(let n=0;n<pos.count;n++)col.fill(pos.getZ(n)>0?1:0,n*3,n*3+3);o.geometry.setAttribute('color',new T.BufferAttribute(col,3));m.vertexColors=true;o.position.z=-len*.42;seat.add(o);return {m,speed};});
 const soft=()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),r=rng('puff');for(let i=0;i<26;i++){const X=64+(r()-.5)*62,Y=64+(r()-.5)*44,q=12+r()*26,g=x.createRadialGradient(X,Y,0,X,Y,q);g.addColorStop(0,'rgba(255,255,255,.2)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128);}return keep(new T.CanvasTexture(c));},puff=soft(),bow=new T.Sprite(keep(new T.SpriteMaterial({map:puff,color:0xffa050,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,depthTest:false,fog:false})));bow.position.set(0,-1.1,-7);bow.scale.set(17,8,1);seat.add(bow);
 const r=rng('entry-cloud'),tint=new T.Color(haze),clouds=Array.from({length:46},()=>{const o=new T.Sprite(keep(new T.SpriteMaterial({map:puff,color:tint.clone().lerp(new T.Color(0xffffff),.35+r()*.4),transparent:true,opacity:0,depthWrite:false,fog:false,rotation:r()*6}))),q={o,x:(r()-.5)*90,y:(r()-.5)*56,z:r()*260,s:26+r()*46};seat.add(o);return q;});
 const cockpit=buildCockpit(T);cockpit.position.y-=.03;camera.add(cockpit);const glow=new T.PointLight(0xff8a3a,0,7,1.6);glow.position.set(0,.4,-1.6);camera.add(glow);
 const nearby=createEntryAir(T,camera,glow,tint);
 const stars=[];root.traverse(o=>{if(o.isPoints){o.material.transparent=true;stars.push([o.material,o.material.opacity]);}});
 const down=new T.Vector3(),eye=new T.Vector3(),ahead=new T.Vector3(),m4=new T.Matrix4(),up=new T.Vector3();
 return {get air(){return nearby.current;},volumeLevel:nearby.volumeLevel,update(dt,time,{shake=true}={}){
   const s=entry.state,k=s.k,pulse=nearby.calm?0:1,motion=nearby.calm?.32:1,jig=shake&&!nearby.calm?s.heat*.011+(s.off>1?s.heat*.012:0):0,h=1.62-ease(k,0,.62)*.5-ease(k,.4,.95)*.105,arc=k*.5;
   // Fall on a curve: the eye turns round the world as it drops, the horizon rises to meet the nose.
   eye.set(0,Math.cos(arc)*h*R,Math.sin(arc)*h*R);camera.position.copy(eye);down.copy(eye).normalize().negate();ahead.set(0,-Math.sin(arc),Math.cos(arc));const dive=.95-ease(k,.2,.9)*.72;ahead.multiplyScalar(Math.cos(dive)).addScaledVector(down,Math.sin(dive));up.copy(down).negate();m4.lookAt(eye,eye.clone().add(ahead),up);camera.quaternion.setFromRotationMatrix(m4);
   camera.rotateY(-s.x*.2+Math.sin(time*41)*jig);camera.rotateX(s.y*.16+Math.sin(time*37+1)*jig);camera.rotateZ(-s.vx*.13+Math.sin(time*29)*jig*.8);air.follow(...eye);air.time(time);
   for(const q of fire){q.m.opacity=Math.pow(s.heat,1.5)*(.62+pulse*.2*Math.sin(time*17+q.speed))*(1-ease(k,.84,.96));q.m.map.offset.y+=dt*q.speed*2.6*motion;q.m.map.offset.x+=dt*s.vx*.02;}bow.material.opacity=Math.pow(s.heat,2)*.5*(.85+pulse*.15*Math.sin(time*23));glow.intensity=Math.pow(s.heat,1.5)*(5+pulse*Math.sin(time*31));
   for(const [m,o] of stars)m.opacity=o*Math.max(0,1-s.heat*1.15)*(1-ease(k,.5,.7));const cl=ease(k,.8,.97);for(const c of clouds){c.z-=dt*230*motion;if(c.z<4)c.z+=260;c.o.position.set(c.x,c.y,-c.z);c.o.scale.set(c.s*1.5,c.s,1);c.o.material.opacity=cl*.75*Math.min(1,(260-c.z)/70)*Math.min(1,c.z/20);}scene.background.setHex(0x010204).lerp(tint,ease(k,.72,.98)*.9);
   nearby.update(s,cl);
  },dispose(){nearby.reset();camera.remove(seat,cockpit,glow);scene.remove(root);clear(seat);clear(root);for(const m of own)m.dispose();glow.dispose();restore();}};
}
