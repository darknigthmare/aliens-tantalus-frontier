import * as THREE from 'three';
import {createRenderer} from '../../src/spee/rendering/renderer.mjs';
const canvas=document.querySelector('#view'),status=document.querySelector('#status');
const radius=3000000;let app,frame=0,az=0,el=0,zoom=2.8,drag=null;
try{
 app=createRenderer(THREE,canvas,{radius});
 const resize=()=>app.resize(canvas.clientWidth,canvas.clientHeight,devicePixelRatio);
 const update=()=>{app.camera.position.set(radius*zoom*Math.sin(az)*Math.cos(el),radius*zoom*Math.sin(el),radius*zoom*Math.cos(az)*Math.cos(el));app.camera.lookAt(0,0,0);};
 const reset=()=>{az=el=0;zoom=2.8;update();};
 const key=e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();az+=(e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0)*.05;el=Math.max(-1.5,Math.min(1.5,el+(e.key==='ArrowUp'?1:e.key==='ArrowDown'?-1:0)*.05));update();};
 const wheel=e=>{e.preventDefault();zoom=Math.max(1.2,Math.min(10,zoom*Math.exp(e.deltaY*.001)));update();};
 const down=e=>{drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId);};
 const move=e=>{if(!drag)return;az-=(e.clientX-drag[0])*.005;el=Math.max(-1.5,Math.min(1.5,el+(e.clientY-drag[1])*.005));drag=[e.clientX,e.clientY];update();};
 const up=()=>{drag=null;};
 const listeners=[[window,'resize',resize],[window,'keydown',key],[canvas,'wheel',wheel,{passive:false}],[canvas,'pointerdown',down],[canvas,'pointermove',move],[canvas,'pointerup',up],[canvas,'pointercancel',up],[document.querySelector('#reset'),'click',reset]];
 for(const [target,type,fn,opts] of listeners)target.addEventListener(type,fn,opts);
 canvas.style.touchAction='none';resize();update();
 function loop(){status.textContent=app.status.lost?'Contexte GPU perdu':'Prototype orbital — '+app.status.tiles+' tuiles';app.render();frame=requestAnimationFrame(loop);}
 frame=requestAnimationFrame(loop);
 window.addEventListener('pagehide',()=>{cancelAnimationFrame(frame);for(const [target,type,fn,opts] of listeners)target.removeEventListener(type,fn,opts);app.dispose();},{once:true});
}catch(e){app?.dispose();status.textContent='Initialisation impossible : '+e.message;}
