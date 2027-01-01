import {COURSES} from '../../src/spee/game/range-course.mjs';
import {armProfile} from '../../src/spee/core/armory.mjs';
import './range.css';

export function coursePicker({h,btn,lang,run}){
 const en=lang==='en';
 return h('div',{cls:'range-events'},COURSES.map((p,i)=>{
  const head=h('div',{},h('span',{},'C-02 / 0'+(i+1)),h('b',{},p[lang]),
    h('span',{},p.seconds?p.seconds+' s':'∞'));
  const button=btn('',()=>run(p.id),{'data-course':p.id});
  button.append(head,h('small',{},p[en?'hintEn':'hintFr']));return button;
 }));
}
export function courseHud(op,view,lang,key,normal){
 const job=view.job,en=lang==='en';
 let title=job?.[lang]??normal;
 const values=[view.done+' / '+view.goal];
 if(view.seconds!==null)values.push(Math.ceil(view.seconds)+' s');
 if(view.id==='line')values.push(key('Tab')+' '+(en?'Recon':'Reconnaissance'));
 else if(job?.base){
  const at=op.availableWeapons.findIndex(w=>armProfile(w).base===job.base);
  const tool=armProfile(op.availableWeapons[at]);
  if(tool)values.push((at<6?key('Digit'+(at+1))+' · ':'')+tool.name);
  else values.push(en?'Recover the tool':'Récupérer l’outil');
 }else if(view.id==='select')values.push(view.errors?(en?'Faults ':'Fautes ')+view.errors:
   (en?'Spare the crosses':'Épargner les croix'));
 else values.push(view.score+' pts');
 return {title,progress:values.join(' · ')};
}

function grouping(h,marks,en){
 const canvas=h('canvas',{cls:'range-group',width:330,height:374,role:'img',
  'aria-label':en?'Last impacts on the target faces':'Derniers impacts sur les silhouettes'});
 const x=canvas.getContext('2d');
 x.fillStyle='#19231e';x.fillRect(0,0,330,374);x.fillStyle='#d3d0b1';
 x.fillRect(78,9,174,94);x.fillRect(31,83,268,266);
 for(const [y,r] of [[53,38],[215,109]]){
  for(let i=0;i<5;i++){
   x.beginPath();x.arc(165,y,r*(1-i*.19),0,Math.PI*2);
   x.fillStyle=i===4?'#d18a3d':i%2?'#d3d0b1':'#30392c';x.fill();
  }
 }
 for(const m of marks){
  const u=m.head?270:418;
  x.beginPath();x.arc(165+m.x*u,(m.head?53:215)-(m.y-(m.head?.439:0))*u,4.7,0,2*Math.PI);
  x.fillStyle='#141510';x.fill();x.lineWidth=2;x.strokeStyle=m.grade===10?'#90efc3':'#ffa761';x.stroke();
 }
 return canvas;
}
export function rangeReport({h,btn,sheet,lang,result,entry,back,review=null}){
 const {course:c,reason,ok,shots,hits}=result,en=lang==='en',l=(f,g)=>en?g:f;
 const title=reason==='timeout'?l('Temps écoulé','Time up'):reason==='casualty'?l('Civil perdu','Civilian lost'):
  !ok?l('Exercice interrompu','Exercise failed'):c.errors?l('Tir à reprendre','Retrain'):l('Exercice réussi','Exercise passed');
 const elapsed=Math.round(10*(c.clock??result.seconds))/10;
 const points=c.score+(ok?c.timeBonus:0);
 const last=entry.state.results??=new Map();
 const key=c.id+'/'+entry.options.arsenal.activeWeapon;
 const best=last.get(key);
 if(ok&&!c.errors&&(!best||points>best.score||points===best.score&&elapsed<best.time))
  last.set(key,{score:points,time:elapsed});
 const rows=[
  [l('Objectifs','Objectives'),c.done+' / '+c.goal],
  [l('Temps','Time'),elapsed.toFixed(1)+' s'],
  [l('Points','Points'),points+''],
  ...(c.id!=='recovery'?[[l('Tirs au but','Hit rate'),(shots?Math.min(100,Math.round(hits/shots*100)):0)+' %']]:[]),
  ...(c.encounter?[[l('Esquives','Dodged'),c.avoided],[l('Charges bloquées','Blocked charges'),c.stopped],
   [l('Interruptions','Interruptions'),c.interrupted],[l('Crêtes brisées','Crests broken'),c.broken]]:[]),
  ...(c.strikes?[[l('Plein centre','Bullseyes'),c.gold+' / '+c.strikes]]:[]),
  ...(c.id==='select'?[[l('Cibles protégées touchées','Protected plates hit'),c.errors+' / 2']]:[]),
  ...(best?[[l('Meilleur score précédent','Previous best'),best.score+' · '+best.time.toFixed(1)+' s']]:[])
 ];
 const body=h('div',{cls:'range-review','data-review':c.id},
  c.marks.length?grouping(h,c.marks,en):null,
  h('div',{},h('h2',{},title),h('p',{},armProfile(entry.options.arsenal.activeWeapon).name),
   h('dl',{},rows.map(([a,b])=>[h('dt',{},a),h('dd',{},b)])),
   h('small',{},l('Prêt rendu. La carrière reste inchangée.','Loan returned. Career unchanged.'))));
 sheet('C-02  /  '+c.spec[lang],body,[btn(l('Rejouer','Retry'),entry.replay,{cls:'main','data-retry':''}),
  review,btn(l('Armurerie','Armory'),back,{'data-range-back':''})],670,back);
}
