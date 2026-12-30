// V218 — What the body tells the player: breath, cold, a blurred eye, a small figure of the wounds. One layer over the picture, softened or absent on request.
import {ANATOMICAL_ZONES_6} from '../../src/spee/core/medical-survival.mjs';
const NS='http://www.w3.org/2000/svg',clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const SHAPE={head:'M20 3a6 7 0 1 0 .01 0z',torso:'M12 19h16l2 5-2 21H12l-2-21z',left_arm:'M8 21 3 40l2 11 4-1 1-11 1-12z',right_arm:'M32 21l5 19-2 11-4-1-1-11-1-12z',left_leg:'M12 47h7l-1 20-1 19h-5l-1-19z',right_leg:'M21 47h7l1 20-1 19h-5l-1-19z'};
export function createSurvivalMode({hud,canvas,audio,opt,L,h,bar}){
 const root=document.createElement('div');root.id='body';root.style.cssText='position:fixed;inset:0;pointer-events:none;overflow:hidden';const layer=css=>{const o=document.createElement('div');o.style.cssText='position:absolute;inset:0;opacity:0;'+css;root.append(o);return o;};
 const tunnel=layer('background:radial-gradient(ellipse 74% 78% at 50% 50%,transparent 46%,#020303d9 88%,#010202 100%)'),pulse=layer('background:radial-gradient(ellipse 70% 74% at 50% 50%,transparent 60%,#4a0a06b0 100%)'),press=layer('background:radial-gradient(ellipse at 50% 50%,transparent 58%,#04121cdd 100%)'),ice=document.createElement('canvas');ice.style.cssText='position:absolute;inset:0;width:100%;height:100%;opacity:0;filter:blur(.7px)';root.append(ice);hud.prepend(root);
 // Frost grows from the rim as branching needles, drawn once.
 {ice.width=960;ice.height=540;const x=ice.getContext('2d',{willReadFrequently:true});let s=7;const r=()=>(s=s*16807%2147483647)/2147483647;const g=x.createRadialGradient(480,270,250,480,270,560);g.addColorStop(0,'#dcecf500');g.addColorStop(.55,'#dcecf53a');g.addColorStop(1,'#e6f2f8d8');x.fillStyle=g;x.fillRect(0,0,960,540);x.lineCap='round';
  const needle=(a,b,w,len,n)=>{const c=a+Math.cos(w)*len,d=b+Math.sin(w)*len;x.strokeStyle=`rgba(232,244,252,${.14+n*.13})`;x.lineWidth=.35+n*.4;x.beginPath();x.moveTo(a,b);x.lineTo(c,d);x.stroke();if(n>0)for(let i=1;i<5;i++)for(const k of [-1,1])needle(a+(c-a)*i/5,b+(d-b)*i/5,w+k*(.9+r()*.3),len*(.42-.05*i)*(.6+r()*.7),n-1);};
  for(let i=0;i<420;i++){const e=i%4,a=e===0?r()*960:e===1?960:e===2?r()*960:0,b=e===0?0:e===1?r()*540:e===2?540:r()*540;needle(a,b,Math.atan2(270-b,480-a)+(r()-.5)*1.1,(e%2?26:20)*(.35+r()*1.5),2);}}
 let last='',blur=0,pant=0,careKind=null,doneAt=-9;
 const amount=()=>[1,.42,0][opt.body??0]??1;
 const off=()=>{for(const o of [tunnel,pulse,press,ice])o.style.opacity=0;if(last){canvas.style.filter='';last='';}};
 return {off,
  step(dt,time,op){
   const p=op.player,b=op.body.s,med=op.medical.state,fc=op.body.factors(med),k=amount(),beat=.5+.5*Math.sin(time*(2.2+b.breath*4)),alive=p.down<=0?1:0;
   tunnel.style.opacity=k*clamp(b.breath*.34*(.75+.25*beat)+b.shaking*.3+(b.panic?.28:0)+(1-alive)*.6,0,.85);pulse.style.opacity=k*clamp(fc.hurt*.1*(.6+.4*beat),0,.36);press.style.opacity=k*clamp(b.squeeze*1.1-.2,0,.75);ice.style.opacity=k*clamp(b.chill*1.25-.15,0,.95);
   blur+=((k*(fc.blur*(.55+.45*Math.sin(time*.9))+(alive?0:.9)))*2.2-blur)*Math.min(1,dt*3);const f=blur>.15?`blur(${blur.toFixed(1)}px)`:'';if(f!==last){canvas.style.filter=f;last=f;}
   // The lungs are heard before anything is read.
   pant-=dt;if(b.breath>.3&&pant<=0&&alive&&!op.site.airless&&!op.site.underwater){pant=1.45-b.breath*.62;audio.play('pant',b.breath);}if(b.panic)audio.play('heart');
   if(b.care){if(careKind!==b.care.kind){careKind=b.care.kind;audio.play('kit');}audio.play('care_'+b.care.kind);}else careKind=null;if(b.drag&&p.moving>.15)audio.play('drag');
  },
  event(e,say,who){
   if(e.type==='heal'){audio.play(e.kind==='injector'?'jab':'buckle');doneAt=1;}
   else if(e.type==='hurt'&&e.zone&&e.kind==='fracture')say(null,`${L(e.zone)} : ${L('sv_broken')}`,2.6);
   else if(e.type==='drag_mate'){audio.play('buckle');say(null,`${who(e.id)} : ${L('sv_held')}`,2.4);}else if(e.type==='drop_mate')audio.play('thud');
   else if(e.type==='mateSafe'){audio.play('ok');say(null,`${who(e.id)} ${L('sv_safe')}`,3.4);}
   else if(e.type==='mateShaken')say(who(e.id),L('sv_shaken'),2.6);else if(e.type==='mateSteady')say(who(e.id),L('sv_steady'),1.8);
  },
  key(op){const m=op.medical.state.zones,b=op.body.s;return ANATOMICAL_ZONES_6.map(z=>[m[z].integrity/8|0,m[z].bleeding?1:0,b.dressed[z]??'',b.torn[z]??0].join('')).join('.')+(b.care?b.care.zone+(b.care.t/b.care.need*24|0):'')+(b.stamina/4|0)+b.winded+b.panic+b.pack;},
  // Six pieces of a body: whole, hurt, open, dressed. Colour is never alone: what bleeds is ringed, what is dressed is barred.
  figure(op){
   const m=op.medical.state.zones,b=op.body.s,bad=ANATOMICAL_ZONES_6.some(z=>m[z].bleeding||m[z].integrity<82||b.torn[z])||b.care;if(!bad&&b.stamina>97)return null;
   const el=(n,a)=>{const o=document.createElementNS(NS,n);for(const k in a)o.setAttribute(k,a[k]);return o;},s=el('svg',{viewBox:'-3 -1 46 90',width:46,height:90,role:'img'}),need=b.care??op.body.need(op.medical.state,op.player.health,op.player.medkits);
   for(const z of ANATOMICAL_ZONES_6){const q=m[z],i=q.integrity,t=b.dressed[z],col=t?'#cfc8b4':i<40?'#d9553d':i<82?'#e2a53c':'#8fc59a';s.append(el('path',{d:SHAPE[z],fill:col,'fill-opacity':i>=82&&!t?.28:.82,stroke:q.bleeding||b.torn[z]?'#ff6a4a':'#0b110e','stroke-width':q.bleeding||b.torn[z]?2.6:.8}));if(t){const c={head:[20,10],torso:[20,32],left_arm:[6,37],right_arm:[34,37],left_leg:[15,64],right_leg:[25,64]}[z];s.append(el('path',{d:`M${c[0]-5} ${c[1]}h10`,stroke:'#0b110e','stroke-width':2}));}}
   const word=b.care?L('sv_'+b.care.kind):need&&!need.jab?`${L(need.zone)} : ${op.body.s.torn[need.zone]?L('sv_torn'):m[need.zone].bleeding?L('bleeding').toLowerCase():L('sv_'+need.kind).toLowerCase()}`:b.panic?L('sv_panic'):b.winded?L('sv_winded'):'';
   return h('div',{style:'display:flex;gap:10px;align-items:end'},s,h('div',{style:'flex:1;display:grid;gap:4px'},word?h('div',{style:`font-size:.92em;line-height:1.2;color:var(--${b.care?'ink':'amber'})`},word):null,b.care?bar(b.care.t,b.care.need):null,b.stamina<97?h('div',{cls:'row sp'},h('span',{},L('sv_breath'))):null,b.stamina<97?bar(b.stamina):null));}
 };
}
