import {RECORDS,recordById} from '../../src/spee/game/recorded-sites.mjs';
import {archiveCommand,archiveStage} from '../../src/spee/game/record-flight.mjs';
import {asName,clockUTC,distance,lightYears} from './navigation-labels.mjs';
import {distanceLy} from '../../src/spee/core/cosmic-grid.mjs';
import {outposts} from '../../src/spee/game/planet-outposts.mjs';

const actions={
 airlock:['Regagner le sas à pied','Walk back to airlock'],jump:['Engager le saut','Engage drive'],rendezvous:['Rejoindre le sas','Rendezvous'],
 attach:['Accoster','Dock'],enter:['Entrer dans la galerie','Enter gallery'],
 guide:['Marcher vers le registre','Walk to the register'],registry:['Signer le registre','Sign the register'],
 approach:['Descendre près du site','Approach the site'],scan:['Identifier la station','Identify station'],
 leave:['Descendre à pied','Disembark'],guideSurface:['Guider vers le terminal','Guide to terminal'],
 return:['Retour au Vesta','Return to Vesta'],rescue:['Appeler les secours','Request rescue'],
 sitePower:['Rétablir le courant','Restore power'],siteHatch:['Ouvrir la porte','Open hatch'],
 siteChannel:['Régler la fréquence','Tune frequency'],siteLog:['Relever les données','Read terminal'],
 wait:['Poursuivre la manœuvre','Continue manoeuvre'],ready:['Entrer dans la mission','Enter mission'],
 sealed:['Enregistrement scellé','Record sealed'],expired:['Période révolue','Period expired'],
 cabin:['Rejoindre le poste de pilotage','Return to the pilot seat'],traffic:['Quitter cette escale','Return from port call'],
 unknown:['Examiner la carte','Check landing map']
};
export function recordPrompt(sim,fr){
 const id=archiveStage(sim).id;
 return actions[id]?.[fr?0:1]??(fr?'Itinéraire':'Route');
}
export function recordPanel(m){
 const {h,key,l,fr,search,open,close,sim,send,state,row,pairs,ink,badge,records}=m;
 const named=q=>asName(q,fr);
 const remembered=sim.record?records.active:records.peek();
 const route=sim.record;
 const saved=recordById(remembered?.id);
 let selected=recordById(state.record)??route??saved??RECORDS[0];
 const body=h('aside',{cls:'nav-detail'});
 const finder=search({
  source:RECORDS.map(q=>({id:q.id,name:named(q),detail:String(q.year)})),
  hint:l('Lieu, parcours, année','Site, scenario, year'),selected:()=>selected.id,
  onSelect:({id})=>{
   selected=recordById(id);state.record=id;paint();finder.highlight();
   if(matchMedia('(max-width:528px)').matches)body.scrollIntoView({block:'start'});
  }
 });
 function briefing(stage){
  const facility=stage.marker&&sim.site?.facilities.read(sim.site.field.player);
  if(selected.via&&['rendezvous','scan','attach','enter','guide','registry'].includes(stage.id))return l('Signer au registre de Katanga pour obtenir l’ordre de descente à Pala.',
   'Sign the register at Katanga to collect your assignment at Pala.');
  if(stage.id==='ready')return l('Le terminal est relié. La navette vous attendra ici.','Terminal linked. Your shuttle will wait here.');
  if(stage.id==='expired')return l('La date du scénario est passée. Recommencer à son année de départ.','The scenario year has passed. Restart at its departure date.');
  if(stage.id==='guideSurface'||stage.id==='siteChannel'){
   if(!facility||stage.marker.id!==facility.id)return l('Suivre le cap du site à pied ou revenir poser la navette à proximité.',
    'Follow the marker on foot or land closer to the site.');
   const t=facility.objective;
   return l(...actions[t])+'   ·   '+distance(facility.distance,fr)+
    (t==='siteChannel'?'   ·   '+String(facility.channel+1)+' → '+String(facility.expected+1):
     t==='sitePower'?l('   ·   boîtier à gauche de l’entrée','   ·   left of the door'):
     t==='siteHatch'?l('   ·   commande à droite','   ·   right of the door'):l('   ·   au fond du poste','   ·   far wall'));
  }
  if(stage.id==='wait')return l('Reprendre le vol. Tab rouvre le parcours à l’étape suivante.','Resume flight. Tab opens this route at the next step.');
  return selected.port?l('Accoster puis signer le registre au fond de la galerie.','Dock and sign the register at the end of the gallery.'):
   l('Se poser, sortir, alimenter le poste et consulter son terminal.','Land, disembark, power the post and read the terminal.');
 }
 function go(){
  const r=archiveCommand(sim,send);
  if(r.ok)close();
 }
 function paint(){
  const q=selected,active=q===route,listing=q===saved;
  const system=sim.atlas.get(q.systemId),planet=system.body(q.bodyId);
  const marker=!q.port&&outposts(planet).find(a=>a.id===q.key);
  const stage=active?archiveStage(sim):null;
  const step=stage?.id;
  const primary=stage?stage.command?go:step==='ready'?()=>records.enter():
   step==='traffic'?()=>open('traffic'):step==='cabin'?()=>open('flight'):step==='unknown'?()=>open('surface'):
    step==='expired'?()=>records.choose(q):close:null;
  const title=stage&&(step==='ready'&&remembered?.field?l('Reprendre la mission','Resume mission'):
   step==='expired'?l('Recommencer','Restart'):recordPrompt(sim,fr));
  const command=active?key(title,primary,'record-step',{cls:'main','data-step':step,disabled:step==='sealed'}):
   listing&&!route?key(l('Reprendre la visite','Resume visit'),()=>records.startFrom(remembered),'record-resume',{cls:'main'}):
   key(l('Commencer depuis la Terre','Start from Earth'),()=>records.choose(q),'record-new',{cls:'main'});
  body.replaceChildren(...[
   badge((q.mission.originalExercise?l('EXERCICE SPEE   /   ','SPEE EXERCISE   /   '):'')+q.year+'   /   '+(q.port?l('ORBITE','ORBIT'):l('SURFACE','SURFACE'))+
    (listing&&remembered.completed?'   ✓':'')),h('h3',{},named(q)),
   row(command,step==='ready'&&remembered.field?key(l('Rejouer au début','Play from start'),()=>records.enter(true),'record-reset'):null,
    listing&&!route?key(l('Recommencer','Restart'),()=>records.choose(q),'record-new'):null),
   active?ink(briefing(stage)):ink(fr?q.mission.briefFr:q.mission.briefEn),
   pairs([l('Système','System'),named(system.point)],[l('Astre','Primary'),named(planet)],
    [l('Depuis Sol','From Sol'),lightYears(distanceLy(sim.atlas.glimpse('sol'),system.point),fr)],
    [l('Accès','Entry'),q.via?q.via+' → Pala':q.port??(active&&marker?named(marker):q.mission.place)],
    active&&[l('Date du bord','Ship time'),clockUTC(sim.s.stamp)]),
   row(key(l('Carte du système','System chart'),()=>open('system',{star:q.systemId,body:q.bodyId}),'record-system'),
    active&&marker?key(l('Carte du site','Site map'),()=>open('surface',{marker:marker.id,star:q.systemId,body:q.bodyId}),'record-map'):null,
    !active&&route?key(l('Parcours actif','Current route'),()=>{state.record=route.id;open('records');},'record-current'):null),
   ink(q.systemId==='sol'?l('Station fictive sur orbite terrestre.','Fictional outpost in Earth orbit.'):
    system.point.source==='astronomy'?l('Position stellaire mesurée. Mondes, orbites et climat de jeu.',
     'Measured star position. Simulated planets, orbits and climate.'):
    l('Système et orbites de jeu, placés selon l’atlas V148.','Simulated system and orbits, placed using chart V148.')),
   ink(l('Le Vesta sert de simulateur. Une sauvegarde de visite séparée conserve le vol et la mission, sans gain de carrière.',
    'Vesta simulator. One separate visit slot holds both flight and scenario. No career rewards.'))
  ].filter(Boolean));
 }
 paint();
 return {root:h('div',{cls:'nav-register nav-records'},finder.root,body)};
}
