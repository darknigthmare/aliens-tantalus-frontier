// Command instruments are textures on the hull. The larger tactical repeater
// in the patrol HUD uses the same scale, symbols and coordinate transform.
import {APC_CONSOLE_SHIFT} from '../game/patrol-surface.mjs';
import {POSTS_RANGE} from '../game/apc-command.mjs';
const ink='#dcf1db',amber='#ffca76',green='#85efbc',muted='#83a8a2',red='#ff8469',base='#061210';
const words={
 bio:['Vitaux','Vitals'],map:['Carte','Map'],systems:['Blindé','Vehicle'],log:['Radio','Radio'],
 follow:['Suivre','Follow'],hold:['Tenir','Hold'],sweep:['Reconnaître','Sweep'],cover:['Couvrir','Cover'],rally:['Embarquer','Rally'],evac:['Évacuer','Evacuate'],
 ack:['Reçu','Copy'],nack:['Refus','Refused'],arrived:['En place','In position'],restored:['Liaison rétablie','Link restored'],lost:['Liaison perdue','Link lost'],
 contact:['Contact','Contact'],reload:['Recharge','Reloading'],empty:['À sec','Empty'],serviced:['Réarmé','Resupplied'],cancelled:['Annulé','Cancelled'],
 clear:['Direct','Live'],shadow:['Obstacle','Obstruction'],weather:['Grain','Squall'],range:['Portée','Range'],jammer:['Brouillage','Jammed'],
 driver:['Conducteur','Driver'],intercom:['À bord','On board'],transport:['Navette','Shuttle'],sensors:['Capteurs','Sensors'],down:['Au sol','Down'],blocked:['Trajet bloqué','Blocked'],
 capacity:['Complet','Full'],stop:['Arrêt requis','Stop first'],access:['Accès fermé','No access'],emptyBay:['Poste libre','Vacant'],
 noVideo:['Sans image','No video'],crew:['Équipe','Team'],door:['Porte','Door'],hull:['Coque','Hull'],fuel:['Carburant','Fuel'],
 guests:['Civils','Civilians'],freight:['Fret','Cargo'],wheels:['Pneus','Tyres'],lights:['Phares','Lights'],kits:['Pièces','Spares'],
 heat:['Chaleur','Heat'],glass:['Vitre','Glass'],mount:['Tourelle','Turret'],ready:['Prêt','Ready'],jam:['Enrayée','Jammed'],
 weatherLevel:['Intempéries','Weather'],wet:['Humide','Wet'],dry:['Sec','Dry'],wind:['Vent','Wind'],links:['Liaisons','Links'],
 objective:['Objectif','Objective'],plate:['Plaque','Plate'],drone:['Drone','Drone'],quiet:['Veille radio','Listening'],
 dock:['Stationnement requis','Stop at a berth'],stock:['Réserve épuisée','Out of stock'],impact:['Avarie','Damage'],busy:['Manœuvre en cours','Busy'],
 noSignal:['Hors ligne','Offline'],noData:['Aucune donnée','No data'],noCrew:['Aucun équipier','No crew'],
};
export const postLabel=(key,lang='fr')=>words[key]?.[+(lang==='en')]??key;
export const callsign=m=>m?.name?.trim().split(/\s+/).at(-1)??m?.id??'—';
export const stamp=t=>[Math.floor(t/60),Math.floor(t%60)].map(n=>String(n).padStart(2,'0')).join('∶');
export function describeMessage(p,event,lang){
 const label=k=>postLabel(k,lang);
 if(!event)return label('quiet');
 const {id,kind,order,reason}=event;
 const name=id?callsign(p.crew.find(m=>m.id===id)):label('crew');
 return [name,label(kind),order&&label(order),reason&&reason!=='clear'&&label(reason)].filter(Boolean).join(' · ');
}

// +Z is forward and +X is port. Coordinates are fractions of the square display.
export function projectMap(v,t){
 const x=t.x-v.x,z=t.z-v.z,c=Math.cos(v.yaw),s=Math.sin(v.yaw);
 return {x:.5+(-x*c+z*s)/(POSTS_RANGE*2),y:.5-(x*s+z*c)/(POSTS_RANGE*2)};
}
export function readMapPoint(v,u,w){
 const left=(.5-u)*2*POSTS_RANGE,ahead=(.5-w)*2*POSTS_RANGE,c=Math.cos(v.yaw),s=Math.sin(v.yaw);
 return {x:v.x+left*c+ahead*s,z:v.z-left*s+ahead*c};
}
function rule(q,x,y,x2,y2,color,width=2){
 q.lineWidth=width;q.strokeStyle=color;q.beginPath();q.moveTo(x,y);q.lineTo(x2,y2);q.stroke();
}
function text(q,x,y,value,color=ink,size=20,width=398,align='left'){
 q.font='bold '+size+'px monospace';q.fillStyle=color;q.textAlign=align;q.fillText(String(value),x,y,width);
}
function ring(q,x,y,r,color,w=2){
 q.lineWidth=w;q.strokeStyle=color;q.beginPath();q.arc(x,y,r,0,Math.PI*2);q.stroke();
}
export function drawPostMap(canvas,p,site,lang='fr'){
 const q=canvas.getContext('2d'),v=p.vehicle,W=420,k=W/(POSTS_RANGE*2);
 q.save();q.scale(canvas.width/W,canvas.height/W);
 q.fillStyle=base;q.fillRect(0,0,W,W);
 const map=t=>{const a=projectMap(v,t);return [a.x*W,a.y*W];};
 for(let i=0;i<=W;i+=30){rule(q,0,i,W,i,'#112e2b',1.25);rule(q,i,0,i,W,'#112e2b',1.25);}
 for(const b of site.boxes){
  const [x,,z]=b.min,[X,,Z]=b.max;
  if(b.mat==='bound'||x>v.x+100||X<v.x-100||z>v.z+100||Z<v.z-100)continue;
  q.fillStyle='#28413b';q.strokeStyle='#416456';q.lineWidth=2;q.beginPath();
  for(const a of [{x,z},{x:X,z},{x:X,z:Z},{x,z:Z}])q.lineTo(...map(a));
  q.closePath();q.fill();q.stroke();
 }
 for(const r of [20,40,60])ring(q,210,210,r*k,'#416254',1.7);
 rule(q,210,0,210,420,'#3f6b58');rule(q,0,210,420,210,'#3f6b58');
 text(q,201,96,'40',muted,17,45,'right');
 q.fillStyle=green;q.beginPath();q.moveTo(210,192);q.lineTo(220,221);q.lineTo(210,217);q.lineTo(200,221);q.fill();
 const [tx,ty]=map(p.target),scale=Math.min(1,182/Math.max(1,Math.hypot(tx-210,ty-210))),gx=210+(tx-210)*scale,gy=210+(ty-210)*scale;
 q.setLineDash([6,7]);rule(q,210,210,gx,gy,'#9b8659');q.setLineDash([]);
 q.save();q.translate(gx,gy);q.rotate(Math.PI/4);q.lineWidth=3.5;q.strokeStyle=amber;q.strokeRect(-8,-8,16,16);q.restore();
 for(const t of p.contacts){
  const [x,y]=map(t);
  if(t.kind==='drone'){ring(q,x,y,8,red,4);rule(q,x-10,y,x+10,y,red);}
  else{q.fillStyle='#d5e0bb';q.fillRect(x-4,y-4,8,8);}
 }
 const marines=p.crew.filter(m=>!m.aboard&&(m.radio.online||m.last));
 for(const m of marines){
  const [x,y]=map(m.radio.online?m:m.last);
  const color=m.radio.online?m.selected?amber:green:muted;
  if(m.selected&&m.dest){q.setLineDash([3,5]);rule(q,x,y,...map(m.watch??m.dest),amber);q.setLineDash([]);}
  if(m.radio.online)rule(q,x,y,x-Math.sin(m.yaw-v.yaw)*21,y-Math.cos(m.yaw-v.yaw)*21,color,2.4);
  ring(q,x,y,m.selected?10:6,color,3);
  const offset=(m.i%2?1:-1)*15,side=m.i<2?1:-1;
  rule(q,x,y,x+offset,y+side*22,color);
  q.fillStyle=base;q.fillRect(x+offset-10,y+side*26-11,20,24);
  text(q,x+offset,y+side*26+8,m.radio.online?m.i+1:'?',color,21,21,'center');
 }
 if(p.mark){
  const [x,y]=map(p.mark);
  ring(q,x,y,13,amber,3);rule(q,x-20,y,x+20,y,amber);rule(q,x,y-20,x,y+20,amber);
 }
 text(q,10,26,Math.round(v.yaw*180/Math.PI+360)%360+'°',ink,22,82);
 text(q,408,26,POSTS_RANGE+' m',ink,22,90,'right');
 text(q,10,406,postLabel('contact',lang).toUpperCase()+' × '+p.contacts.length,muted,19,168);
 text(q,408,406,Math.round(p.target.range)+' m',amber,20,148,'right');
 q.restore();
}

export function systemLines(p,lang='fr'){
 const v=p.vehicle,t=k=>postLabel(k,lang),pct=x=>Math.round(x)+' %';
 return [
  [t('hull'),pct(v.hp/v.max*100)],[t('sensors'),v.jammed?t('jammer'):pct(v.systems.sensors)],
  [t('door'),(v.doorOpen?'↑ ':'↓ ')+pct(v.door*100)],
  [t('fuel'),pct(v.fuel/v.tank*100)],[t('mount'),v.jam?t('jam'):v.reload>0?t('reload'):v.rounds+' / '+v.belts],
  [t('heat'),pct(v.heat)],[t('wheels'),v.wheels.map(Math.round).join('·')],
  [t('glass'),pct(v.systems.glass)],[t('kits'),v.kits],[t('guests')+' / '+t('freight'),v.guests+' / '+v.freight],
  [t('weatherLevel'),Math.round(p.weather/1.4*100)+' % · '+t(v.wet?'wet':'dry')],
  [t('wind'),p.wind.toFixed(1)],[t('objective'),p.target[lang]??p.target.fr]
 ];
}
function vitals(q,m,y,time,lang){
 const color=!m.radio.online?red:m.hp<42||m.selected?amber:green;
 text(q,9,y+23,(m.i+1)+' '+callsign(m).toUpperCase(),color,23,196);
 text(q,410,y+23,m.radio.online?Math.round(m.hp)+' %':postLabel('noSignal',lang),color,22,146,'right');
 rule(q,0,y+89,420,y+89,'#385950');
 if(!m.radio.online){text(q,10,y+65,postLabel(m.radio.cause,lang),muted,22);return;}
 text(q,9,y+53,m.synthetic?'SYN':m.pulse+' BPM',ink,18,102);
 text(q,9,y+77,m.synthetic?'BUS':m.breathing+' / min',muted,17,102);
 if(m.synthetic){
  text(q,168,y+65,'ALDEN · '+Math.round(m.radio.strength*100)+' %',green,21);return;
 }
 for(const vital of [true,false]){
  q.strokeStyle=vital?color:muted;q.lineWidth=vital?2.3:1.75;q.beginPath();
  const rate=(vital?m.pulse:m.breathing)/60;
  for(let x=112;x<417;x+=2){
   const u=((x/305*2.7-time)*rate+m.i*.18+1e5)%1;
   const wave=!vital?Math.sin(2*Math.PI*u)*.43:u<.04?-.21:u<.07?1:u<.11?-.34:u<.3?.14*Math.sin((u-.11)*16):0;
   q.lineTo(x,y+(vital?53:76)-wave*18);
  }
  q.stroke();
 }
}
export function drawPostScreen({bio,names,map},op){
 const p=op.post,lang=op.lang??'fr',q=bio.q;
 const label=k=>postLabel(k,lang);
 q.fillStyle=base;q.fillRect(0,0,420,420);
 text(q,10,29,label(p.page).toUpperCase(),amber,24,235);text(q,410,29,stamp(p.time),muted,21,130,'right');
 rule(q,10,38,410,38,'#4e6965');
 if(p.page==='map')drawPostMap(bio.c,p,op.site,lang);
 else if(p.page==='bio'){
  p.crew.forEach((m,i)=>vitals(q,m,43+i*93,p.time,lang));
  if(!p.crew.length)text(q,11,205,label('noCrew'),muted);
 }else if(p.page==='systems'){
  systemLines(p,lang).forEach(([name,data],i)=>{
   const y=65+i*28;
   text(q,11,y,name,muted,20,188);text(q,409,y,data,ink,20,200,'right');
  });
 }else{
  if(!p.history.length)text(q,11,205,label('quiet'),muted);
  p.history.slice(-7).reverse().forEach((a,i)=>{
   const y=66+i*51;
   text(q,11,y,stamp(a.t),muted,17,120);
   text(q,11,y+22,describeMessage(p,a,lang),a.kind==='nack'?red:green,20,397);
  });
 }
 bio.t.needsUpdate=true;
 const bar=names.q;
 bar.fillStyle=base;bar.fillRect(0,0,names.c.width,names.c.height);
 p.crew.forEach((m,i)=>text(bar,9+i*190,28,(m.selected?'▶ ':'')+(i+1)+' '+callsign(m).toUpperCase(),m.selected?amber:!m.radio.online?red:green,24,174));
 names.t.needsUpdate=true;
 drawPostMap(map.c,p,op.site,lang);map.t.needsUpdate=true;
}
export function updateHelmetText(f,op,i){
 const p=op.post,m=p.crew[i],link=m?.radio,lang=op.lang??'fr',strength=Math.round((link?.strength??0)*100);
 const key=[lang,m?.selected,link?.cause,link?.video,strength,f.live,m?.order,Math.floor(p.time)].join('|');
 if(f.key===key)return;
 f.key=key;
 const q=f.q,label=k=>postLabel(k,lang),active=link?.video&&f.live;
 q.clearRect(0,0,256,192);
 q.fillStyle=active?'#03110cbb':'#03110c88';
 q.fillRect(0,0,256,24);q.fillRect(0,169,256,23);
 const color=!link?.online?red:m.selected?amber:ink;
 if(m?.selected){q.lineWidth=4;q.strokeStyle=amber;q.strokeRect(2,2,252,188);}
 text(q,9,17,(i+1)+'   '+callsign(m).toUpperCase(),color,15,168);
 text(q,247,17,m?strength+' %':'—',color,14,61,'right');
 if(!active){
  const status=label(!m?'emptyBay':link.video?'noVideo':link.cause);
  text(q,128,100,status.toUpperCase(),color,19,221,'center');
 }
 text(q,9,185,m?.order?label(m.order).toUpperCase():'—',color,13,157);
 text(q,247,185,stamp(p.time),color,13,70,'right');
 f.words.needsUpdate=true;
}

// The command chair faces physical displays. A zoom changes the eye's angle
// and lens, never the helmet's source or the position of the receiving Marine.
export function postLens(post,local,aspect){
 const index=post.focus?post.channels.findIndex(c=>c.id===post.selected):-1;
 const zoom=index>=0,dz=(zoom?.02-(index%2)*.44:-.49)+APC_CONSOLE_SHIFT-local.z,dx=-1.032-local.x;
 const dy=(zoom?1.735-(index>>1)*.31:1.585)-local.y;
 const side=!zoom&&post.page!=='bio'&&aspect>=1.05;
 const fov=zoom?Math.max(aspect>1.82?28:23.6,29/aspect):Math.max(51,2*Math.atan((side?1.09:.94)/Math.max(.35,aspect))*180/Math.PI);
 return {zoom,lean:side?.20:0,fov:Math.min(fov,138),yaw:Math.atan2(dx,dz),pitch:Math.atan2(dy,Math.hypot(dx,dz))};
}

// Recesses, protective rails and channel lamps are deliberately simple
// geometry. The screens and optics stay owned by the shared vehicle interior.
export function postHardware(T,{B,C,keep,plain}){
 const frame=plain(0x29352f,.66,.23),rubber=plain(0x070d0e,.9,.03);
 const steel=plain(0x778478,.58,.5),label=plain(0xc0ad76,.82,.16);
 const lamps=[];
 function mount(y,z,w,h){
  for(const a of [-1,1]){
   B(.025,h+.038,.023,rubber,-1.021,y,z+a*(w*.5+.011));
   B(.027,.02,w+.035,frame,-1.019,y+a*(h*.5+.01),z);
   for(const side of [-1,1])C(.0045,.006,steel,-1.003,y+a*(h*.5+.009),z+side*(w*.5-.007),0,0,Math.PI/2);
  }
 }
 for(let i=0;i<4;i++){
  const y=1.735-(i>>1)*.31,z=.02-(i%2)*.44;
  mount(y,z,.36,.27);
  const led=keep(new T.MeshBasicMaterial({color:0x29342f}));
  const lamp=B(.007,.021,.009,led,-1.003,y+.10,z+.192);
  lamp.name='apc-channel-lamp-'+i;lamps.push(led);
 }
 mount(1.58,-.96,.58,.58);
 for(const a of [-1,1]){
  const z=a<0?-1.31:.286;
  B(.084,.73,.047,frame,-1.025,1.56,z);
  for(const y of [1.32,1.81]){
   B(.09,.036,.034,rubber,-.957,y,z);
   B(.015,.018,.012,label,-.906,y,z);
  }
  C(.012,.49,steel,-.912,1.565,z);
 }
 for(let i=0;i<9;i++){
  B(.026,.012,.08,rubber,-1.003,1.239,-.59-i*.076);
  B(.022,.014,.025,i===1||i===6?label:frame,-.991,1.218,-.59-i*.076);
 }
 return post=>{
  for(const [i,m] of lamps.entries()){
   const c=post?.crew[i];
   m.color.setHex(!c?0x29342f:!c.radio.online?0xe34f3c:c.selected?0xffbe5b:c.radio.video?0x5ae7a2:0x6a8da4);
  }
 };
}

// Pick the mesh under the tap, including the perspective of a slanted monitor.
export function postPicker(T,feeds,bio){
 const ray=new T.Raycaster(),meshes=feeds.map(f=>f.screen).concat(bio.screen);
 return (camera,x,y)=>{
  ray.setFromCamera({x:2*x-1,y:1-2*y},camera);
  const hit=ray.intersectObjects(meshes,false)[0];
  if(!hit?.uv)return null;
  return {index:meshes.indexOf(hit.object),u:hit.uv.x,w:1-hit.uv.y};
 };
}
