import {surveyed,localCourse,surfaceEntries,waypoint} from './ground-bearing.mjs';
import {createSurfaceChart} from './surface-chart.mjs';
import {outposts} from '../../src/spee/game/planet-outposts.mjs';
import {measureSurface} from '../../src/spee/game/flight-corridor.mjs';
import {asName,distance,coordinate,decimal,heading,DEG,why} from './navigation-labels.mjs';

export function surfacePanel(m){
 const {sim,opt,h,fr,l,go,send,save,relief,refresh,ink,badge,key,row,pairs,field,search,controls,state}=m;
 const s=sim.s,f=sim.observer(),body=f.body,here=s.mode==='landed',earth=body.id==='earth';
 const mutable=!here&&body.landable&&!s.plan&&s.mode!=='distress';
 const map=h('canvas',{'data-surface-chart':''}),side=h('aside',{cls:'nav-detail'});
 const progress=h('p',{cls:'nav-ink',role:'status'}),lookup=h('div',{cls:'nav-lookup'});
 const history=sim.history(),marks=surveyed(sim.site),route=sim.site?.destination;
 const guiding=here&&!!sim.site.navigate;
 const landmarks=surfaceEntries(marks,body,f,fr);
 const safeAltitude=mutable&&['station','berth'].includes(s.mode);
 const locations=outposts(body),title=asName(body,fr);
 let marker=null,closed=false,epoch=0,waiting=false,cursor=null,entry=null;
 const picked=()=>cursor??(here?route??f:s.target??f);
 const chart=createSurfaceChart(map,{fr,onSelect:pick});
 const sync=()=>chart.update({body,lat:f.lat,lon:f.lon,yaw:f.yaw,quality:opt.quality,history,marks,sun:f.subsolar,target:here?cursor??route:picked()});
 const centre=(p,zoom=false)=>{
  chart.center(p.lat,p.lon);
  if(zoom)chart.zoom(7);
 };
 const overview=()=>{
  const area=localCourse(body,f,picked());
  chart.center(area.lat,area.lon);chart.zoom(area.zoom/chart.status().zoom);
 };
 const coord=(axis,min,max)=>h('input',{type:'text',inputMode:'decimal',maxLength:14,
  autocomplete:'off','data-angle':axis,'aria-label':axis,min,max});
 const lat=coord('lat',-90,90),lon=coord('lon',-180,180),yaw=coord('heading',0,360);
 const number=input=>input.value.trim()?Number(input.value.trim().replace(',','.')):NaN;
 const check=(input,value)=>Number.isFinite(value)&&value>=Number(input.min)&&value<=Number(input.max);
 const parse=()=>{
  const values=[lat,lon,yaw].map(number);
  const a=[lat,lon,yaw].find((t,k)=>!check(t,values[k]));
  if(a){progress.textContent=why('coordinates',fr);a.focus();return;}
  pick({lat:values[0]/DEG,lon:values[1]/DEG,yaw:-values[2]/DEG});
  centre(picked());
 };
 const form=h('div',{cls:'nav-coords'},field('LAT °',lat),field('LON °',lon),field(l('CAP °','HDG °'),yaw),key('↵',parse,'angles',{'aria-label':l('Viser','Set target')}));
 for(const a of [lat,lon,yaw])a.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();parse();}});
 const setProgress=text=>{progress.textContent=text;};
 function cancel(){
  epoch++;if(waiting)relief.cancel();waiting=false;
 }
 function pick(p,item=null,keep=false){
  if(!keep){cancel();setProgress('');}
  marker=item;state.marker=item?.id??null;
  if(mutable){
   // A negative terrain report remains the actual selected point. A
   // nearby alternative is offered only after an explicit request.
   send('target',{lat:p.lat,lon:p.lon,yaw:p.yaw??s.target?.yaw??s.yaw},{quiet:true});
   cursor=null;
  }else cursor=p;
  sync();paint();entry?.highlight();
 }
 function location(item){
  const next=mutable?item.landing??item:item;
  pick(next,item);centre(next);
 }
 function alternate(){
  cancel();
  const a=send('safe',picked(),{quiet:true});
  if(!a.ok){setProgress(why(a.reason,fr));return;}
  marker=null;state.marker=null;setProgress('');entry.highlight();sync();paint();centre(picked());
 }
 async function request(){
  if(waiting){cancel();setProgress(l('Demande annulée','Request cancelled'));paint();return;}
  if(!safeAltitude||!earth)return;
  const stamp=++epoch;
  waiting=true;
  const current=marker??picked();
  const info=l('Lecture du relief…','Reading terrain…');
  setProgress(info);paint();
  const result=await relief.request(current);
  if(closed||stamp!==epoch)return;
  waiting=false;
  if(result.ok&&relief.apply()){
   const p=marker?.landing??current;
   pick(p,marker,true);centre(p);refresh();save();
   setProgress(l('Relief actif','Terrain active')+' · '+distance(relief.status().active.radiusM,fr)+' · '+
    ({network:l('réseau','online'),cache:'cache',mixed:l('mixte','mixed'),save:l('sauvegarde','save')})[result.source]);
  }else{paint();setProgress(why(result.reason??'atlas',fr));}
 }
 function remove(){
  cancel();
  if(!safeAltitude||!relief.clear())return;
  pick(marker?.landing??marker??picked(),marker,true);
  refresh();save();setProgress(l('Retour à l’atlas embarqué','On-board atlas restored'));
 }
 function paint(){
  const q=picked(),ready=q.ok&&mutable,reason=q.reason;
  const d=measureSurface(body,f,q);
  const ref=marker&&measureSurface(body,q,marker);
  const name=marker?asName(marker,fr):title;
  const dataset=relief.status();
  lat.value=decimal(q.lat*DEG,6,fr);lon.value=decimal(q.lon*DEG,6,fr);
  yaw.value=decimal((-(q.yaw??s.yaw)*DEG+360)%360,2,fr);
  side.replaceChildren(...[badge(here?l('Site actuel','On the ground'):!mutable?l('Lecture seule','Read only'):
   ready?l('Pose autorisée','Cleared to land'):l('Pose interdite','No landing'),mutable&&!ready?'warning':''),
   h('h3',{},name),ink(coordinate(q,fr,5),'code'),!here&&marker&&ref?ink(l('Distance au poste','Offset from site')+' · '+distance(ref.distanceM,fr)):null,
   pairs([l('Arc au sol','Ground arc'),distance(d.distanceM,fr)],[l('Relèvement','Bearing'),heading(d.bearing)],
    Number.isFinite(q.groundM)&&[l('Altitude terrain','Terrain height'),distance(q.groundM,fr)],
    Number.isFinite(q.clearanceM)&&[l('Dénivelé','Unevenness'),decimal(q.clearanceM,2,fr)+' m'],
    ready&&s.hasAPC&&['M577',q.apcReady?l('Accès libre','Ramp clear'):l('Reste à bord','Stays aboard'),q.apcReady?'':'hot']),
   mutable&&!ready?ink(why(reason??'target',fr),'warning'):null,!body.landable?ink(why('noSurface',fr),'warning'):null,
   guiding?row(key(l('Guider vers ce point','Guide to this point'),()=>go('navigate',waypoint(q,marker)),'waypoint',{cls:'main',disabled:d.distanceM<.5}),
    route?key(l('Retirer le repère','Clear bearing'),()=>go('navigate',null),'cancelWaypoint'):null):null,
   guiding?ink(l('Le cap est direct. Contournez les obstacles sur le terrain.','Direct bearing. Steer around obstacles on the ground.')):null,
   mutable?key(l('Autre site proche','Find alternate'),alternate,'safe',{disabled:waiting,cls:'nav-fill'}):null,
   earth&&h('div',{cls:'nav-dem'},badge(dataset.active&&relief.used(q)?l('Relief fin','Fine terrain'):l('Atlas terrestre','Earth atlas')),
    safeAltitude?key(waiting?l('Interrompre','Cancel'):l('Charger le relief local','Load local terrain'),request,'terrain',{cls:'nav-fill'}):
     ink(l('Le relief se règle en formation ou à quai.','Adjust terrain in formation or at berth.')),
    safeAltitude&&dataset.active&&!waiting?key(l('Revenir à l’atlas','Use atlas'),remove,'clearTerrain',{cls:'nav-fill'}):null,
    safeAltitude?ink(l('Tuiles publiques selon disponibilité. Le dernier relevé est sauvegardé.','Public tiles where available. The latest patch travels with the save.')):null),
   mutable?key(l('Lancer la descente','Begin descent'),()=>go('approach'),'descend',{disabled:!ready||waiting,cls:'main nav-fill'}):null].filter(Boolean));
 }
 const rows=[...landmarks,...history.map((p,i)=>({name:l('Site visité ','Visited site ')+(history.length-i),id:'old/'+i,point:p,detail:coordinate(p,fr,2)})),
  ...locations.map(item=>({name:asName(item,fr),id:item.id,search:item.fr+' '+item.en,detail:coordinate(item,fr,1),item}))];
 if(rows.length){
  entry=search({source:rows,hint:l('Chercher un lieu','Search sites'),selected:()=>landmarks.find(r=>r.item===marker)?.id??marker?.id,
   onSelect:q=>{if(q.item)location(q.item);else{pick(q.point);centre(q.point);}if(here)overview();}});
  lookup.append(entry.root);
 }else lookup.append(badge(l('Reconnaissance','Survey')),ink(l('Aucun repère local. Choisissez un site sur la carte.',
  'No local landmarks. Select a point on the chart.')));
 const main=h('figure',{},map,
  controls(chart,()=>centre(picked(),true),()=>{chart.zoom(.0000005);centre({lat:0,lon:0});},[
   key(l('Position','Position'),()=>centre(f),'position'),here?key(l('Trajet','Course'),overview,'groundFit'):
    key(l('Sous le vaisseau','Below ship'),()=>{pick(f);centre(f);},'subcraft')]),
  here?ink(l('Sélectionnez un symbole ou son nom. La liste donne aussi accès aux points superposés.','Pick a symbol or its name. The list also includes overlapping points.')):ink(l('Glisser pour explorer · molette ou pincement pour zoomer · cliquer pour viser. L’orange signale une zone interdite.',
     'Drag to explore · scroll or pinch to zoom · click to aim. Orange marks unsafe terrain.')),
  form,here?ink(l('Nord et est positifs. Le cap de la navette est conservé.','North and east positive. The shuttle keeps its heading.')):ink(l('Latitude nord et longitude est positives. Le cap règle l’axe de sortie du M577.',
    'North latitude and east longitude are positive. Heading sets the M577 deployment axis.')),progress);
 const root=h('div',{cls:'nav-three'},main,side,lookup);
 if(here){yaw.disabled=true;yaw.title=l('Axe de la navette','Shuttle heading');}
 const pin=state.surfacePin;state.surfacePin=null;
 if(here&&pin)cursor=pin;
 const selected=here?pin??route:locations.find(q=>q.id===state.marker);
 if(selected)marker=selected;
 sync();if(here)overview();paint();entry?.highlight();
 return {root,chart,dispose(){closed=true;cancel();chart.dispose();}};
}
