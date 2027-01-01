import './field-instruments.css';

const state={
 ready:['Prêt','Ready'],active:['Sur site','Deployed'],returning:['Retour','Returning'],offline:['Hors ligne','Offline'],
 empty:['Déchargé','Depleted'],lost:['À récupérer','Stranded'],restricted:['Non attribué','Not issued']
};
const badge={detector:'DT',tecker:'TK',pups:'PS',jammer:'BR'};
const short={detector:'#9fd9a9',tecker:'#ffb979',pups:'#86d8e4',jammer:'#c6adff'};
const saturated=(v,k)=>Math.min(k,Math.max(-k,v));
function draw(canvas,op,s,lang){
 const g=canvas.getContext('2d'),yaw=op.player.yaw,cs=Math.cos(yaw),sn=Math.sin(yaw);
 const center=108,radius=96,reach=Math.max(16,Math.ceil(Math.max(0,...s.contacts.map(c=>c.d),...s.items.map(c=>c.distance??0))/8)*8);
 g.clearRect(0,0,216,216);g.lineWidth=1.5;g.strokeStyle='#6b9b896d';g.fillStyle='rgba(4,17,14,.91)';
 g.beginPath();g.arc(center,center,radius+4,0,Math.PI*2);g.fill();g.stroke();
 g.save();g.clip();
 for(let r=radius;r>0;r-=radius/3){
  g.beginPath();g.arc(center,center,r,0,Math.PI*2);g.stroke();
 }
 g.beginPath();g.moveTo(12,center);g.lineTo(204,center);g.moveTo(center,12);g.lineTo(center,204);g.stroke();
 g.beginPath();g.moveTo(108,96);g.lineTo(116,115);g.lineTo(108,111);g.lineTo(100,115);g.closePath();g.fillStyle='#eeeaca';g.fill();
 const point=c=>[center+(-c.x*cs+c.z*sn)*radius/reach,center-(c.z*cs+c.x*sn)*radius/reach];
 g.font='bold 15px monospace';g.textAlign='center';
 for(const c of s.contacts){
  const [x,y]=point(c);
  g.fillStyle=g.strokeStyle=short[c.device];
  if(c.kind==='route'){
   g.globalAlpha=.78;g.fillRect(x-2,y-2,4,4);g.globalAlpha=1;
  }else if(c.kind==='motion'){
   g.beginPath();g.arc(x,y,5,0,Math.PI*2);g.fill();
  }else{
   g.lineWidth=2.5;g.strokeRect(x-6,y-6,12,12);
  }
  if(Math.abs(c.y)>3&&c.kind!=='route')g.fillText(c.y>0?'▲':'▼',x+11,y+3);
 }
 for(const i of s.items){
  if(!i.location)continue;
  const [x,y]=point(i.location);
  g.strokeStyle=short[i.id];g.lineWidth=1.7;g.beginPath();g.moveTo(x-3,y-3);g.lineTo(x+3,y+3);g.moveTo(x-3,y+3);g.lineTo(x+3,y-3);g.stroke();
  g.fillStyle=short[i.id];g.fillText(badge[i.id],center+saturated(x-center,78),center+saturated(y-center-8,78));
 }
 g.restore();g.textAlign='right';g.fillStyle='#b8d7c6';g.font='bold 16px monospace';g.fillText(reach+' m',212,210);
 const n=s.contacts.filter(c=>c.kind!=='route').length;
 const text=lang==='en'?n+' returns at '+reach+' m range':n+' échos sur une portée de '+reach+' m';
 canvas.setAttribute('aria-label',text);
}
function radar(h,op,s,lang){
 const c=h('canvas',{width:216,height:216,role:'img'});draw(c,op,s,lang);return c;
}
export function instrumentPanel(op,{h,btn,lang,select}){
 const s=op.instruments,english=lang==='en',pair=(fr,en)=>english?en:fr;
 const action=q=>q.distance===null?pair('Déployer','Deploy'):q.canCollect?pair('Ramasser','Collect'):
  q.flying&&q.charge>0?pair('Rappeler','Recall'):pair('Approchez à 2 m','Move within 2 m');
 const units=s.items.map(q=>{
  const distance=q.distance===null?'':Math.round(q.distance)+' m · ';
  const label=pair(q.fr,q.en),power=Math.ceil(q.charge)+' %';
  const cta=q.available?action(q):'';
  return btn([
   h('span',{cls:'gear-code',style:'color:'+short[q.id]},badge[q.id]),
   h('span',{cls:'gear-info'},h('b',{},label),
    h('span',{cls:'gear-meta'},state[q.state][+english]+' · '+distance+power+' · '+pair('Portée ','Range ')+q.range+' m'),
    h('span',{cls:'gear-hint'},pair(q.hintFr,q.hintEn))),
   h('span',{cls:'gear-action'},cta)
  ],()=>select(q.id),{'data-instrument':q.id,disabled:!q.available,style:'--instrument:'+short[q.id]});
 });
 const survey=s.items.find(q=>q.id==='pups');
 return h('div',{cls:'gear-panel'},
  s.items.some(q=>q.distance!==null)?h('section',{cls:'gear-summary'},radar(h,op,s,lang),h('div',{},
   h('strong',{},pair('Réseau de terrain','Field network')),
   h('span',{},pair('● Mouvement  ·  □ Désignation','● Motion  ·  □ Marked contact')),
   h('span',{},pair('× Appareil  ·  ▲ ▼ Dénivelé','× Device  ·  ▲ ▼ Elevation')),
   survey?.hits?h('span',{},'PUPS · '+survey.hits+'/36 '+pair('secteurs','sectors')):null)):null,
  h('div',{cls:'gear-units'},units),
  s.probes?.length?h('div',{cls:'gear-probes'},s.probes.map(q=>btn([
   h('b',{},pair(q.fr,q.en)+' · '+q.reach+' m'),
   h('span',{},pair(q.hintFr,q.hintEn)),
   h('small',{},(q.cell==='torch'?pair('Lampe','Light'):'M314')+' '+Math.round(q.charge)+' % · −'+q.cost+' %')
  ],()=>select(q.id),{'data-probe':q.id,disabled:!q.available}))):null,
  h('small',{},pair('Dotation pour la sortie. La charge restante est conservée à la récupération.',
   'Issued for this sortie. Collecting a device preserves its remaining charge.')));
}

let screen,canvas,message,count,previous=null,drawTime=0;
function mount(hud){
 screen=document.createElement('div');screen.id='gear-overlay';
 canvas=document.createElement('canvas');canvas.width=canvas.height=216;canvas.setAttribute('role','img');
 count=document.createElement('span');
 message=document.createElement('span');message.setAttribute('role','status');
 screen.append(canvas,count,message);hud.append(screen);
}
export function updateInstruments(hud,op,lang){
 if(!op?.instrumentRig?.visible||op.player.vehicle||op.player.loader){
  if(screen)screen.hidden=true;
  previous=null;return;
 }
 if(!screen)mount(hud);
 else if(screen.parentElement!==hud){hud.append(screen);previous=null;}
 if(previous===op&&op.time>=drawTime&&op.time-drawTime<.08)return;
 drawTime=op.time;previous=op;
 const s=op.instruments,active=s.items.filter(i=>i.distance!==null);
 screen.hidden=false;
 const show=active.length>0;
 canvas.hidden=count.hidden=!show;
 if(show){
  draw(canvas,op,s,lang);
  const contacts=s.contacts.filter(c=>c.kind!=='route');
  const label=contacts.length?'● '+contacts.length+' · '+Math.round(Math.min(...contacts.map(c=>c.d)))+' m':
   active.some(i=>i.state==='offline')?lang==='en'?'OFFLINE':'HORS LIGNE':active.map(i=>badge[i.id]).join(' ');
  if(count.textContent!==label)count.textContent=label;
 }
 message.hidden=!s.note;
 const line=s.note?s.note[lang==='en'?'en':'fr']:'';
 if(line!==message.textContent)message.textContent=line;
}
