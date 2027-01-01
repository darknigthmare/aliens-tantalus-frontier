// Printed switches and diagnostic glass share the exact same readings. The
// overlay is only used on an actual sight. All coordinates here are pixels.
const text={
 enter:['INSTALLATION','BOARDING'],close:['FERMETURE','CLOSING'],scan:['EXAMEN','SCANNING'],
 diagnosis:['BILAN','FINDINGS'],treat:['SOINS','TREATMENT'],report:['CONTRÔLE','REVIEW'],open:['OUVERTURE','OPENING'],leave:['SORTIE','EGRESS'],
 head:['TÊTE','HEAD'],torso:['TORSE','TORSO'],left_arm:['BRAS G','L ARM'],right_arm:['BRAS D','R ARM'],
 left_leg:['JAMBE G','L LEG'],right_leg:['JAMBE D','R LEG'],
 laceration:['COUPURE','CUT'],acid_burn:['ACIDE','ACID'],blunt:['CONTUS.','BRUISE'],fracture:['FRAC.','BREAK'],
 health:['SANTÉ','HEALTH'],wait:['PATIENTEZ','PLEASE WAIT'],apply:['SOIGNER','TREAT'],backup:['SECOURS','BACKUP'],
 isolate:['PONT D','DECK D'],exit:['SORTIR','EXIT'],view:['CAMÉRA','CAMERA'],feed:['COUPER','POWER OFF'],restore:['RÉTABLIR','RESTORE'],
 release:['ARRÊT','STOP'],tripped:['COURANT COUPÉ','POWER LOST'],bio:['CONTACT • PONT D','CONTACT • DECK D'],
 quarantine:['ISOLEMENT • D','ISOLATION • D'],ready:['AUCUNE LÉSION','ALL CLEAR'],bleed:['SAIGNEMENT','BLEEDING'],
 symptoms:['RÉVEIL CRYO','CRYO WAKE'],pending:['EXAMEN EN COURS','ASSESSING'],post:['SOINS EFFECTUÉS','TREATED'],
 confirm:['CONFIRMER LES SOINS','CONFIRM TREATMENT'],pause:['BASCULER SUR SECOURS','USE BACKUP POWER']
};
const word=(k,en)=>text[k]?.[+en]??k;
export function podWords(pods,en){
 const s=pods.active,c=pods.chart,off=pods.stopped(),p=pods.primary(),alert=off||c.isolated;
 const note=off?'pause':!s.scanned?'pending':c.isolated?c.bio==='exposed'?'bio':'quarantine':
  s.applied?'post':c.bleeding?'bleed':c.cryo?'symptoms':p==='treat'?'confirm':!c.indicated?'ready':s.phase;
 return {header:word(off?'tripped':s.phase,en),note:word(note,en),alert,primary:p,
  buttons:[p==='treat'?'apply':p??'wait','view',s.off?'restore':'feed','release'].map(k=>word(k,en))};
}
export function createHealthScreen(K){
 const {T,keep}=K;
 if(typeof document==='undefined')return {mat:K.metal(0x092525),paint(){}};
 const canvas=document.createElement('canvas'),g=canvas.getContext('2d');
 canvas.width=1024;canvas.height=666;
 const map=keep(new T.CanvasTexture(canvas));map.anisotropy=4;map.colorSpace=T.SRGBColorSpace;
 const mat=keep(new T.MeshBasicMaterial({map,toneMapped:false,transparent:true,depthWrite:false}));
 let signature='';
 function paint(pods,en,visor,time,calm,pad){
  const s=pods.active,c=pods.chart,w=podWords(pods,en),k=pods.progress,off=pods.stopped();
  const clock=calm?0:Math.floor(time*10);
  const next=[s.phase,s.id,visor,pad,s.selected,en,clock,s.aux,off,w.note,Math.round(k*70),c.health,c.heart,c.bio,c.bleeding].join('/');
  if(signature===next)return;
  signature=next;
  const corp=s.id==='podLuxe',family=corp?'Arial, sans-serif':'monospace',
   ice=visor?'#7eefff':corp?'#f4dab1':'#9ae5bb',paper='#f2fafa',dim='#98b0b0',
   line=visor?'#316584':corp?'#5e6060':'#2e5a56',red='#ff866e',amber='#ffce79',dark=visor?'#051a2ae3':corp?'#14212a':'#051916';
  const paint=(v,x,y,px,max,color=paper,align='left')=>{
   g.font='bold '+px+'px '+family;g.fillStyle=color;g.textAlign=align;g.fillText(v,x,y,max);
  };
  const rect=(x,y,b,h,col)=>{g.fillStyle=col;g.fillRect(x,y,b,h);};
  g.clearRect(0,0,1024,666);
  g.save();
  if(visor){g.beginPath();g.moveTo(34,0);g.lineTo(1024,0);g.lineTo(1024,493);g.lineTo(991,526);g.lineTo(0,526);g.lineTo(0,34);g.closePath();g.clip();}
  rect(0,0,1024,526,dark);
  rect(0,0,1024,6,w.alert?red:ice);
  const name=visor?visor+'   /   B':corp?'B   /   LUXE':'USCM   /   B';
  paint(name,31,53,35,225,ice);paint(w.header,276,54,42,455,w.alert?red:paper);
  paint(off?'×':s.aux?'AUX':'BUS A',1002,52,32,151,s.aux?amber:off?red:ice,'right');
  rect(26,73,968,9,line);rect(26,73,968*k,9,w.alert?red:ice);
  const visible=s.scanned&&!off;
  paint(word('health',en),27,142,32,148,dim);
  paint(visible?c.health+' %':'—',200,146,50,157,c.health>=60?paper:amber);
  const rate=off?'—':c.heart;
  paint(rate+' BPM',982,144,42,204,c.heart>=150?red:paper,'right');
  if(!off){
   const t=clock/10*c.heart/60;
   g.beginPath();g.strokeStyle=ice;g.lineWidth=4;
   for(let j=0;j<358;j++){
    const p=(j/156+t)%1;
    const pulse=.44*Math.exp(-900*(p-.38)**2)-Math.exp(-1750*(p-.44)**2)+.32*Math.exp(-720*(p-.51)**2)-.18*Math.exp(-90*(p-.73)**2);
    g.lineTo(386+j,128+37*pulse);
   }
   g.stroke();
  }
  for(const [i,z] of c.zones.entries()){
   const x=i%2?536:25,y=204+80*(i>>1),show=visible||!off&&s.phase==='scan'&&k>(i+.5)/6;
   const color=!show?line:z.bleeding||z.integrity<45?red:z.integrity<90?amber:ice;
   paint(word(z.zone,en),x,y,34,168,show?paper:dim);
   paint(show?(z.trauma?word(z.trauma,en):'')+(z.bleeding?' •':''):'',x+176,y,29,152,color);
   paint(show?Math.round(z.integrity)+' %':'···',x+456,y,34,126,show?color:dim,'right');
   rect(x,y+15,456,11,line);if(show)rect(x,y+15,456*z.integrity/100,11,color);
  }
  rect(25,407,969,3,line);
  paint(w.note,27,466,38,667,w.alert?red:c.bleeding?amber:ice);
  paint(visible?'CRYO  '+Math.ceil(c.cryo)+' s':Math.round(k*100)+' %',992,465,35,287,c.cryo?amber:ice,'right');
  if(!visor&&!corp)for(let y=3;y<520;y+=5)rect(0,y,1024,1,'#00120842');
  g.restore();
  const codes=pad?['A','Y','X','B']:['↵','B','P',en?'ESC':'ÉCH'];
  for(let i=0;i<4;i++){
   const x=i*256+6,disabled=!i&&!w.primary,chosen=i===s.selected&&!disabled;
   const fg=disabled?dim:i===3?red:i===2?amber:ice;
   rect(x,538,244,125,chosen?fg:visor?'#051e32e0':'#14282c');
   rect(x,655,244,8,fg);
   paint(codes[i],x+122,580,30,202,chosen?'#213f3d':dim,'center');
   paint(w.buttons[i],x+122,631,34,217,chosen?'#061515':fg,'center');
  }
  map.needsUpdate=true;
 }
 return {mat,paint};
}
