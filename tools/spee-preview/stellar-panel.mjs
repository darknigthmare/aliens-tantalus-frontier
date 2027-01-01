import {driveReadout} from './drive-panel.mjs';
import {createOrbitChart} from './orbit-chart.mjs';
import {createSectorChart} from './sector-chart.mjs';
import {asName,clockUTC,duration,decimal,distance,lightYears,word,why} from './navigation-labels.mjs';
import {addressOf,randomAddress,distanceLy,LOCAL,UNIVERSE_RADIUS_LY} from '../../src/spee/core/cosmic-grid.mjs';
import {jumpCost} from '../../src/spee/game/carrier-route.mjs';
import {AU_M} from '../../src/spee/game/solar-system.mjs';

export function stellarPanel(model){
 const {h,fr,l,sim,opt,state,open,go,key,ink,row,badge,search,pairs,controls}=model;
 const {atlas,s}=sim,home=sim.system.point;
 const name=q=>asName(q,fr);
 const label=q=>q.source==='ophir'?name(q).split(',')[0]:name(q);
 const sector=q=>asName(atlas.sector(q.id),fr);
 const graphic=h('canvas',{'data-star-chart':''}),details=h('aside',{cls:'nav-detail'});
 const status=h('p',{cls:'nav-ink',role:'status'});
 const chart=createSectorChart(graphic,{fr,onSelect:id=>choose(id,false)});
 const info=point=>{
  const cost=jumpCost(home,point),here=point.id===home.id;
  const star=point.star,d=cost.lightYears;
  const route=here||s.localOnly||s.mode!=='berth'?null:sim.price(point.id);
  chart.update({home,target:point,atlas,quality:opt.quality,route});
  const cite=point.source==='astronomy'?l('Catalogue','Catalogue')+' · '+(point.sourceRef??'JPL'):
   point.source==='homage'?l('Coordonnées de jeu inspirées de la carte V148.','Game coordinates based on chart V148.'):
   point.source==='ophir'?l('Coordonnées de campagne.','Campaign positions.'):l('Étoile et cortège générés à cette adresse.','Star and planets generated for this address.');
  const blocked=s.localOnly&&!here?'local':s.mode!=='berth'?'berth':null;
  details.replaceChildren(...[badge(here?l('Votre système','Your system'):word(point.source,fr)),
   h('h3',{},label(point)),ink(point.code??point.id,'code'),ink(sector(point)),
   pairs([l('Distance','Distance'),lightYears(d,fr)],
    [l('Étoile','Star'),(star.spectralType??'')+' '+Math.round(star.temperatureK)+' K'],
    [l('Rayon','Radius'),distance(star.radiusM,fr)],
    !here&&route?.reason!=='noLane'&&[(route?.relays??cost.relay)?l('Relais longue portée','Long-range relay'):l('Vol FTL','FTL travel'),duration(route?.durationS??cost.days*86400,fr),'hot']),
   ink(cite),blocked&&ink(why(blocked,fr),'warning'),
   key(l('Voir les planètes','View planets'),()=>open('system'),'planets',{cls:'nav-fill'}),
   !here?key(l('Saut vers ','Jump to ')+label(point),()=>go('travel',{systemId:point.id}),'jump',{cls:'main nav-fill',disabled:!!blocked||!!route&&!route.ok}):null,
   driveReadout(model,{quote:route,to:point.id,refresh:()=>info(point)})].filter(Boolean));
 };
 function choose(id,focus=true){
  try{
   const point=atlas.glimpse(id);
   state.star=point.id;state.body=null;
   sim.log.sight(point.id);status.textContent='';
   info(point);finder.highlight();if(focus)chart.center(point);
   return true;
  }catch{status.textContent=why('address',fr);return false;}
 }
 const toRecord=q=>({id:q.id,name:label(q),search:[q.fr,q.en,q.code,q.star.spectralType].join(' '),
  detail:lightYears(distanceLy(home,q),fr)});
 const galaxies=atlas.landmarks.map(g=>{
  const id=addressOf([0,0,0],g.id);
  return {...toRecord(atlas.glimpse(id)),search:[g.fr,g.en,g.id].join(' '),name:name(g)};
 });
 const listNear=[...atlas.nearby(home.id,22)].map(toRecord);
 const archive=[...atlas.named].sort((a,b)=>distanceLy(home,a)-distanceLy(home,b)).map(toRecord);
 const controlsHolder=row();
 const finder=search({hint:l('Étoile ou adresse','Star name or address'),selected:()=>state.star,
  source:archive,onSelect:q=>choose(q.id),
  empty:l('Entrez une adresse puis validez avec ↵.','Enter an address and press ↵.'),
  onSubmit(value,results){
   if(value&&(/^[A-F\d]{4}[-]/i.test(value)||value.includes('/')||!results.length)){
    choose(value);return true;
   }
   return false;
  },aux:controlsHolder});
 function group(mode){
  state.starGroup=mode;
  const recent=sim.log.book.seen.map(id=>toRecord(atlas.glimpse(id)));
  finder.set(({near:listNear,named:archive,seen:recent,galaxies})[mode]);
  controlsHolder.replaceChildren(...[['near',l('Proches','Nearby')],['named',l('Catalogue','Catalogue')],
   ['galaxies',l('Galaxies','Galaxies')],['seen',l('Repérées','Sighted')]].map(([k,label])=>
    key(label,()=>group(k),'group-'+k,{cls:k===mode?'picked':''})));
 }
 function scout(cosmic){
  const id=randomAddress(s.seed+'/'+s.systemId+'/'+(++s.serial),{cosmic,sector:home.sector??LOCAL});
  choose(id);
 }
 const figure=h('figure',{},graphic,
  controls(chart,()=>chart.center(),()=>chart.center(null),[
   key(l('Galaxies','Galaxies'),()=>{chart.setRadius(59000000);group('galaxies');},'galaxyScale'),
   key(l('Univers','Universe'),()=>chart.setRadius(UNIVERSE_RADIUS_LY*1.1),'cosmicScale')]),
  ink(l('Glisser pour tourner · molette ou pincement pour zoomer · cliquer sur un point pour le choisir.',
    'Drag to rotate · scroll or pinch to zoom · click a point to select it.')),status,
  row(key(l('Explorer ce secteur','Scout current sector'),()=>scout(false),'randomLocal'),
   key(l('Explorer au loin','Scout deep space'),()=>scout(true),'randomDeep'),
   key('Sol',()=>choose('sol'),'sol'),key(l('Origine','Origin'),()=>choose(s.origin.systemId),'homeStar')),
  ink(l('Adresse locale sur 48 bits. Exemple','48-bit local address, e.g.')+'  C0DE-2A7B-104F  ·  M31/8000-8000-8000','code'));
 const root=h('div',{cls:'nav-three'},figure,details,finder.root);
 info(atlas.glimpse(state.star??home.id));group(state.starGroup??'named');
 return {root,dispose:chart.dispose,chart};
}

export function systemPanel(model){
 const {h,fr,l,sim,opt,state,open,go,key,ink,row,badge,search,pairs,controls}=model;
 const {atlas,s}=sim,sys=atlas.get(state.star??s.systemId),here=sys.id===s.systemId;
 const name=q=>asName(q,fr),graphic=h('canvas',{'data-orbit-chart':''});
 const details=h('aside',{cls:'nav-detail'}),title=asName(sys.point,fr).split(',')[0];
 const port=here&&!s.plan&&!sim.site&&s.mode!=='distress'?sim.traffic?.port():null;
 const openPort=()=>open('traffic',{orbital:null});
 const chart=createOrbitChart(graphic,{fr,onSelect:id=>select(id,false),onPort:openPort});
 let picked=state.body&&sys.has(state.body)?sys.body(state.body):here?sim.body:sys.home;
 const update=()=>chart.update({system:sys,stamp:s.stamp,port,bodyId:here?s.bodyId:null,targetId:picked.id,quality:opt.quality});
 const records=sys.bodies.map(b=>{
  const parent=b.parentId&&b.parentId!==sys.star.id?name(sys.body(b.parentId)):null;
  return {id:b.id,name:name(b),search:b.name+' '+b.fr+' '+b.en+' '+(parent??''),detail:parent??distance(b.orbitM,fr)};
 });
 const finder=search({source:records,hint:l('Planète ou satellite','Planet or moon'),
  selected:()=>picked.id,onSelect:q=>select(q.id,true),limit:90});
 function select(id,centre=true){
  if(!sys.has(id)||id===sys.star.id)return;
  picked=sys.body(id);state.star=sys.id;state.body=id;finder.highlight();update();paint();
  if(centre)chart.center(id);
 }
 function paint(){
  const b=picked,current=here&&b.id===s.bodyId,q=sim.quote(sys.id,b.id);
  const plan=q.plan,reason=s.mode!=='berth'?'berth':q.reason;
  const parent=sys.body(b.parentId);
  const source=sys.id==='sol'?l('Éphémérides approchées','Approximate ephemerides'):
   b.source==='exoplanet'?l('Exoplanète observée · climat et relief simulés','Observed exoplanet · climate and terrain simulated'):
    word(b.source??sys.point.source,fr);
  const est=k=>b.estimates?.includes(k)||b.source==='ophir'||b.source==='homage'?'≈ ':'';
  const display=word(b.kind,fr);
  const star=b.parentId===sys.star.id;
  const distanceNow=star?Math.hypot(...Object.values(sys.pos(b,s.stamp))):b.orbitM;
  details.replaceChildren(...[badge(display+' · '+(b.landable?l('Pose possible','Landable'):l('Orbite seule','Orbit only'))),
   h('h3',{},name(b)),ink(name(parent)+'  /  '+b.id,'code'),
   pairs([l('Rayon','Radius'),est('radiusM')+decimal(b.radiusM/1000,b.radiusM<100000?2:0,fr)+' km'],
    [l('Gravité','Gravity'),est('massKg')+decimal(b.gravity,b.gravity<.1?4:2,fr)+' m/s²'],
    [l('Pression','Pressure'),b.pressurePa?decimal(b.pressurePa*.001,b.pressurePa<100?4:1,fr)+' kPa':l('Vide','Vacuum')],
    [star?l('Distance à l’étoile','Distance to star'):l('Demi-grand axe','Semimajor axis'),star?decimal(distanceNow/AU_M,3,fr)+(fr?' ua':' au'):distance(distanceNow,fr)],
    [l('Rotation','Spin'),duration(Math.abs(b.rotationS),fr)],
    [l('Période orbitale','Orbit period'),duration(b.periodS,fr)]),
   ink(source),q.route?driveReadout(model,{quote:q.route,to:sys.id,refresh:paint}):plan?pairs([l('Parcours','Journey'),plan.type==='fold'?lightYears(plan.lightYears,fr):distance(plan.distanceM,fr)],
    [plan.relay?l('Relais','Relay'):l('Transit','Transit'),duration(plan.durationS,fr),'hot']):null,
   current&&port?key(port.code+' · '+l('Trafic orbital','Orbital traffic'),openPort,'traffic',{cls:'nav-fill'}):null,
   current&&!sim.s.plan&&b.landable?key(l('Carte de surface','Surface chart'),()=>open('surface'),'surface',{cls:'main nav-fill'}):
    current?ink(l('Astre actuel','Current body')):h('div',{},
     reason&&!q.route?ink(why(reason,fr),'warning'):null,
     key(l('Rejoindre ','Travel to ')+name(b),()=>go('travel',{systemId:sys.id,bodyId:b.id}),'travel',{disabled:!!reason,cls:'main nav-fill'}))].filter(Boolean));
 }
 const figure=h('figure',{},graphic,
  controls(chart,()=>chart.center(picked.id),()=>chart.center(null),[
   key(l('Système actuel','Current system'),()=>{state.star=s.systemId;state.body=s.bodyId;open('system');},'currentSystem'),
   key(l('Étoiles','Stars'),()=>open('stars'),'toStars')]),
  ink(l('Échelles métriques. Les symboles sont agrandis. Double-clic ou F pour centrer. D active la loupe.',
    'Metric scales. Symbols enlarged. Double click or F to centre. D toggles the inset.')),
  row(badge(title+'  ·  '+sys.bodies.length+' '+l('corps','bodies')),ink(clockUTC(s.stamp),'code')));
 const root=h('div',{cls:'nav-three'},figure,details,finder.root);
 update();paint();
 return {root,dispose:chart.dispose,chart};
}
