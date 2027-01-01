import {loaderCodes} from './loader-controls.mjs';
const pct=x=>Math.round(x*100)+'%';
const line=(el,t)=>{if(el.textContent!==t)el.textContent=t;};
const signed=n=>(n<0?'−':'+')+Math.abs(n).toFixed(2);
export function createLoaderDash({h,opt,keyName,root,touchDevice,touchKey}){
 const local=(fr,en)=>opt.lang==='en'?en:fr;
 const unit=h('div',{cls:'loader-dash'});unit.hidden=true;root.append(unit);
 const work=h('div',{cls:'ld-instruction'}),event=h('b',{}),goal=h('span',{}),foot=h('span',{});
 work.append(goal,event,foot);unit.append(work);
 const boxes=['L','R'].map((side,i)=>{
  const div=h('div',{cls:'ld-limb ld-'+side});
  const hand=h('b',{}),mass=h('span',{}),scale=h('i',{}),bar=h('i',{}),text=h('small',{}),guide=h('small',{});
  div.append(h('header',{},hand,mass),h('div',{cls:'ld-slot'},scale),h('div',{cls:'ld-line'},text,h('span',{cls:'ld-rail'},bar)),guide);unit.append(div);
  if(touchDevice){
   const pad=h('div',{cls:'ld-tap ld-touch-'+side});
   for(const [k,s] of [['up','↑'],['grip','↔'],['down','↓'],['hit','✦']]){
    const release=()=>touchKey('ld-'+k+side,false);
    pad.append(h('button',{type:'button','data-claw':k+side,on:{
     pointerdown:e=>{e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);touchKey('ld-'+k+side,true);},
     pointerup:release,pointercancel:release,lostpointercapture:release}},s));
   }
   unit.append(pad);
  }
  return (q,codes)=>{
   const key=a=>keyName(codes.get(a+side));
   const name=i?local('Droite','Right'):local('Gauche','Left');
   const state=q.fault?local('PANNE','FAULT'):q.blocked?local('Butée','Stop'):q.locked?q.job+' · '+q.mass+' kg':
    q.closing?local('Prise','Closing')+' '+q.job:q.attack?local('Impact','Impact'):q.target?local('Prêt','Ready')+' '+q.target:
    q.shut?local('Fermée','Closed'):pct(q.opening);
   div.dataset.status=q.fault||q.blocked?'bad':q.locked?'load':q.target?'ready':'idle';
   line(hand,name);line(mass,state);
   line(text,Math.round(q.pose.gap*100)+' cm   /   '+q.pose.y.toFixed(2)+' m');
   scale.style.width=pct(q.opening);bar.style.width=pct(q.hp/100);
   const reading=q.closest;
   line(guide,reading&&!q.target?reading.id+'   '+signed(reading.across)+'   '+signed(reading.along):
    touchDevice?local('Intégrité ','Integrity ')+Math.round(q.hp)+'%':key('close')+' / '+key('open')+'   ↔     '+key('up')+' / '+key('down')+'   ↕');
  };
 });
 const radar=h('div',{cls:'ld-radar'}),blips=Array.from({length:3},()=>h('i',{}));radar.append(...blips);unit.append(radar);
 const contact={shutter:['Volet','Shutter'],beam:['Traverse','Beam'],load:['Charge','Load']};
 const hazards={
  overload:['Charge excessive · vérins de force','Overload · fit high-torque rams'],
  blocked:['Obstacle','Obstruction'],braced:['Contact avec le décor','Structure contact'],down:['Cible neutralisée','Target down'],
  clamped:['Verrouillée','Secured'],paired:['Deux pinces requises','Both claws needed'],
  released:['Libérée','Released'],delivered:['Fret accepté','Cargo accepted'],shutter:['Verrou levé','Gate released'],
  drop:['Choc sur la charge','Hard landing'],overheat:['Refroidissement','Cooling'],fault:['Bras en panne','Arm offline'],
  rammed:['Choc sur le châssis','Chassis impact'],impact:['Impact','Impact']
 };
 const task=(Y,r)=>{
  const both=r.readings.every(a=>a.locked),any=r.readings.some(a=>a.locked);
  if(r.step==='twins')return any?local('Déposer sur les cases A et B','Lower onto bays A and B'):
   local('Prendre les caisses A et B','Pick up crates A and B');
  if(r.step==='heavy')return both?local('Déposer le bâti sur C','Lower the frame onto C'):
   local('Saisir C avec les deux pinces','Grip C with both claws');
  if(r.step==='gate')return Y.s.unlocked?local('Ouverture du volet','Gate opening'):local('Pousser la porte jaune','Push the yellow gate');
  if(r.step==='arena')return local('Drones en approche','Drones inbound')+' · '+r.targets;
  return local('Parcours réussi','Course clear')+' · '+Y.s.completed.toFixed(1)+' s';
 };
 function hide(){unit.hidden=true;root.classList.remove('using-loader');}
 function show(Y,body){
  const r=Y.sensor(),s=Y.s,stats=Y.arms.stats,c=loaderCodes(opt),snap=s.log.at(-1),key=a=>keyName(c.get(a));
  unit.hidden=false;root.classList.add('using-loader');
  boxes.forEach((f,i)=>f(r.readings[i],c));
  const lane=Math.hypot(body.x-Y.station.x,body.z-Y.station.z)<36;
  line(goal,lane?task(Y,r):'P-5000  /  '+local('Service libre','Free duty'));
  const last=snap&&s.seconds-snap.t<1.38&&hazards[snap.key];
  const id=snap?.id;
  const name=contact[id]?local(...contact[id]):id;
  let cue=last?local(...last)+(name?' · '+name:''):'';
  if(!cue&&!touchDevice){
   if(r.step==='gate')cue=key('shove')+'  ·  '+local('Pousser','Push');
   else if(r.step==='arena')cue=local('Clic gauche et droit','Left and right click')+'  /  '+key('shove');
   else if(r.mass)cue=key('up')+' ↑   '+key('down')+' ↓   ·   '+key('openL')+' + '+key('openR')+' ↔';
   else cue=key('closeL')+' + '+key('closeR')+'   ·   '+local('Fermer','Close');
  }
  line(event,cue);
  line(foot,stats.flame?(touchDevice?'':key('tool')+'   ')+local('Jet ','Torch ')+Math.ceil(s.gas)+'%  /  '+local('Chaleur ','Heat ')+Math.floor(s.heat)+'%':
   r.mass?Math.round(r.mass)+' kg':'');
  radar.hidden=!r.radar;
  for(let i=0;i<blips.length;i++){
   const p=r.radar?.[i],b=blips[i];b.hidden=!p;
   if(p){b.style.left=(50-Math.max(-45,Math.min(45,p.x*3)))+'%';b.style.top=(50-Math.max(-45,Math.min(45,p.z*3)))+'%';}
  }
 }
 return {show,hide,unit};
}
