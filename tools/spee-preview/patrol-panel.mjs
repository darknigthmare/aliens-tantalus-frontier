import {distance,planar,wrap} from '../../src/spee/game/patrol-chart.mjs';
import {ORDERS,occupant} from '../../src/spee/game/patrol-crew.mjs';
import {flightPermit} from '../../src/spee/game/duty-navigation.mjs';
import {why as flightReason} from './navigation-labels.mjs';
import {createFreightPanel,freightNames} from './patrol-freight-panel.mjs';
import {createFlightConsole,flightNames} from './flight-console.mjs';
import {boardingDisplay,boardingNames,nearbyCabin} from './patrol-boarding-panel.mjs';
import {createDeckPanel,deckNames} from './patrol-deck-panel.mjs';
const names={
 ...deckNames,
 ...boardingNames,
 ...flightNames,
 ...freightNames,
 hangar:['Pont C','Deck C'],ground:['Au sol','Landed'],bay:['Sortie du porteur','Clearing carrier'],orbit:['Orbite','Orbit'],entry:['Haute atmosphère','Upper atmosphere'],clouds:['Couche nuageuse','Cloud layer'],approach:['Approche','Approach'],hover:['Vol stationnaire','Hover'],
 land:['Surface','Surface'],track:['Voie ferrée','Rail'],shaft:['Puits','Shaft'],ocean:['Eaux côtières','Coastal waters'],mooring:['Amarrage','Docking'],
 driver:['Pilote','Pilot'],gunner:['Tireur','Gunner'],commander:['Commandement','Command'],passenger:['Passager','Passenger'],remote:['Télécommande','Remote'],marine:['À pied','On foot'],cabin:['Cabine','Cabin'],
 chase:['Extérieur','Chase'],cockpit:['À bord','First person'],overhead:['Plongée','Overhead'],manual:['Manuel','Manual'],assist:['Assisté','Assisted'],auto:['Auto','Auto'],
 parked:['Au parc','Parked'],loading:['Chargement du M577','Loading M577'],lifting:['Levage','Lifting'],secured:['M577 arrimé','M577 secured'],transit:['En soute','In hold'],
 lowering:['Ouverture de la soute','Lowering bay'],unloading:['Débarquement','Unloading'],deployed:['M577 au sol','M577 deployed'],
 follow:['Suivre','Follow'],hold:['Tenir','Hold'],sweep:['Reconnaître','Sweep'],cover:['Couvrir','Cover'],rally:['Embarquer','Rally'],evac:['Évacuer','Evacuate'],
 checks:['Contrôle des systèmes','System check'],checked:['Contrôles terminés','Checks complete'],ignition:['Mise en poussée','Ignition'],flight:['Train rentré à 32 m','Gear up at 32 m'],
 aboard:['À bord','Aboard'],outside:['Pied au sol','Outside'],seatChanged:['Changement de poste','Changed seats'],contact:['Contact','Contact'],
 computer:['Trajectoire engagée','Flight plan engaged'],arrived:['À destination','Arrived'],returned:['De retour à la base','Home again'],found:['Relais repéré','Relay found'],
 clear:['Rien de nouveau','Nothing new'],passengerAboard:['Passager à bord','Passenger aboard'],freight:['Fret chargé','Cargo loaded'],rescued:['Passager en sécurité','Passenger safe'],delivered:['Fret livré','Cargo delivered'],
 serviced:['Ravitaillement terminé','Resupplied'],mustered:['Escouade à bord','Squad aboard'],order:['Ordre reçu','Copy'],detached:['Départ sans le blindé','Leaving the APC'],targets:['Exercice en cours','Drill live'],
 standDown:['Exercice terminé','Drill ended'],ping:['Touché pendant l’exercice','Training impact'],mountShot:['Tir','Shot'],impact:['Avarie','Damage'],
 relay:['Changement de conducteur','Changing drivers'],copilot:['Conduite déléguée','Driver took control'],
 reliefCrew:['Embarquer un Marine valide dans le blindé','Seat an available Marine in the APC'],slowGear:['Passer sous 23 km/h, hors route automatique','Slow below 23 km/h with auto off'],
 noLink:['Liaison radio interrompue','Radio link lost'],access:['Accès indisponible','Access unavailable'],away:['Hors de portée de la soute','Out of bay range'],busy:['Manœuvre en cours','Busy'],taken:['Siège déjà occupé','Seat occupied'],
 stop:['Immobiliser le véhicule','Stop the vehicle'],here:['Déjà sur place','Already here'],dock:['Rejoindre une aire à faible vitesse','Stop at a marked berth'],wheel_support:['Appui de roue manquant','Wheel unsupported'],
 actor:['Dégager la rampe','Clear the ramp'],obstacle:['Obstacle sur la rampe','Ramp obstructed'],blocked:['Trajet bloqué','Route obstructed'],align:['Réaligner le blindé','Align APC'],lost:['Véhicule hors service','Machine disabled'],
 clearBay:['Libérer le blindé, fermer sa porte','Clear the APC and close its door'],secureFirst:['Arrimer le M577 ou autoriser le départ à vide','Secure the APC or authorise an empty flight'],
 hatch:['Approcher de l’écoutille','Move to the hatch'],crew:['Rappeler l’escouade','Recall squad'],capacity:['Capacité atteinte','Full'],seat:['Prendre place','Take a seat'],ammo:['Bande indisponible','No belt available'],
 gear:['Vérifier le train','Check gear'],sensors:['Capteurs indisponibles','Sensors offline'],power:['Vérifier moteur et carburant','Check engine and fuel'],
 repair:['Immobilisation ou pièces nécessaires','Stop first or check spares'],door:['Fermer la porte','Close the door'],stock:['Réserve locale épuisée','Local supply exhausted'],noFreight:['Aucun transfert ici','No transfer here'],
 flat:['Aire plane requise','Flat pad required'],sink:['Réduire la descente','Reduce sink rate'],perimeter:['Limite du secteur','Edge of sector'],
 home:['Rejoindre la base','Return to base'],disembark:['Sortir du véhicule','Leave the vehicle'],unknown:['Indisponible','Unavailable']
};
import {t as phrase,WEAPON_NAMES} from '../../src/spee/game/text.mjs';
import {readArms} from './field-readings.mjs';
import {createLoaderDash} from './loader-dash.mjs';
import {loaderCodes} from './loader-controls.mjs';
import {createCommandPanel} from './apc-command-panel.mjs';
import {createDriverPanel} from './apc-driver-panel.mjs';
import {createGunnerPanel} from './apc-gunner.mjs';
export function patrolPanel({sim,h,btn,sheet,enterOrbit,hide,keyName,ui,opt,send,finish,pickPost,pickDrive,pickFlight,title,options,storage,touchDevice,touchKey}){
 const {s,cargo,chart}=sim;
 const l=(fr,en)=>opt.lang==='en'?en:fr,t=k=>names[k]?names[k][+(opt.lang==='en')]:k,pad=b=>b?.[opt.lang]??b?.fr??'—';
 const root=h('div',{id:'patrol-ui'});ui.before(root);
 const div=cls=>h('div',{cls}),id=div('flight-id'),detail=div('flight-detail'),radio=div('flight-radio'),marker=div('flight-marker');
 const head=div('flight-heading'),meters=div('flight-meters'),hint=div('flight-hint'),keys=div('flight-keys'),alert=div('flight-alert');
 const status=div('flight-band'),aim=div('flight-sight');
 status.append(id,detail);aim.textContent='＋';root.append(status,radio,marker,head,meters,hint,keys,alert,aim);
 const deckPanel=sim.ship?createDeckPanel({root,sim,h,btn,opt,keyName,hide,sheet,send}):null;
 const gunnerPanel=sim.turret?createGunnerPanel({root,sim,h,btn,opt,send,menu,touchDevice}):null;
 const driverPanel=sim.drive?createDriverPanel({root,sim,h,btn,keyName,opt,send,menu,pickDrive,primary,perform,t,touchDevice}):null;
 const consolePanel=sim.flightDeck?createFlightConsole({sim,root,h,btn,keyName,opt,send,pickFlight,t,touchDevice}):null;
 const command=sim.post?createCommandPanel({root,sim,h,btn,keyName,opt,send,menu,pickPost}):null;
 const instrument=sim.loader?createLoaderDash({h,opt,keyName,root,touchDevice,touchKey}):null;
 const manifest=createFreightPanel({h,btn,root,sim,opt,send,pad,t,act,keyName});
 let signature='',last=-1;
 const hot=(label,action,arg=null,code=null)=>({label,action,arg,code});
 function primary(){
  const duty=deckPanel?.primary();if(duty)return duty;
  const bay=boardingDisplay(sim,l,t);if(bay)return hot(bay.label,'use',null,bay.busy?null:'KeyE');
  const direct=manifest.quick();if(direct)return direct;
  const v=sim.body(),c=cargo?.state,stop=sim.zone(),role=sim.role();
  if(s.transfer||s.walkTo||s.checks||s.launch||c?.controlled&&!c.paused||s.path||s.apcPath||s.order==='rally')return hot('×'+s.rate,'speed',null,'KeyY');
  if(c?.controlled)return hot(l('Reprendre','Continue'),'cargo',null,'KeyK');
  if(!s.seat){
   if(sim.atHome()&&(s.departed||sim.loader?.s.completed!==null&&sim.loader?.s.completed!==undefined)&&!sim.available.end)return hot(l('Clore la patrouille','End patrol'),'finish');
   if(cargo?.present&&c.phase==='parked'&&!s.detached)return hot(l('Charger le M577','Load M577'),'cargo',null,'KeyK');
   if(cargo?.ready&&cargo.present&&c.vehicle.hp>0){
    const returnTrip=s.crew.some(m=>m.mount?.unit==='apc')||s.apcMoved;
    if(returnTrip&&planar(s.apc,cargo.line)<.34)return hot(l('Récupérer le M577','Recover M577'),'cargo',null,'KeyK');
    if(!returnTrip&&distance(s.player,s.apc)<35)return hot(l('Rejoindre le M577','Board M577'),'walkTo','apc');
   }
   const b=sim.deck.nearest();
   if(distance(s.player,b.at)<3.05)return hot(l('Monter','Board')+' · '+sim.spec(b.unit).serialLabel,'board',b.unit,'KeyE');
   if(distance(s.player,b.at)<42)return hot(l('Rejoindre','Walk to')+' '+sim.spec(b.unit).serialLabel,'walkTo',b.unit);
   return hot(l('Scanner','Scan'),'scan');
  }
  if(sim.loader){
   const work=sim.loader,r=work.sensor(),j=r.readings;
   if(r.step==='complete')return hot(l('Descendre','Disembark'),'leave',null,'KeyE');
   if(r.step==='gate'&&!work.s.unlocked)return hot(l('Pousser','Push'),'claws','shove');
   if(r.step==='arena')return hot(l('Frappe double','Twin strike'),'claws','press');
   if(j.some(q=>q.target&&!q.locked))return hot(l('Prendre','Lift cargo'),'claws','close');
   if(j.some(q=>q.locked||q.closing||q.shut))return hot(l('Relâcher','Release'),'claws','open');
   return hot(l('Descendre','Disembark'),'leave',null,'KeyE');
  }
  if(sim.post?.active&&s.camera==='cockpit')return hot(t(sim.post.state.order),'order',sim.post.state.order);
  if(role==='cabin'){
   const prompt=driverPanel?.prompt();
   return prompt?hot(prompt,'use',null,'KeyE'):hot(l('Siège pilote','Pilot seat'),'seat',0,'KeyE');
  }
  if(sim.active()==='apc'){
   if(s.crew.some(m=>!m.aboard))return hot(l('Rappeler l’escouade','Recall squad'),'order','rally');
   if(planar(v,cargo.line)>.35||Math.abs(wrap(v.yaw-s.main.yaw))>.06)return hot(l('Réaligner','Realign'),'align',null,'KeyR');
   if(s.crew.some(m=>m.mount?.unit==='apc')||s.apcMoved)return hot(l('Descendre','Disembark'),'leave',null,'KeyE');
   if(role!=='commander')return hot(l('Poste de commandement','Command seat'),'seat',2);
   return hot(l('Déployer l’escouade','Deploy squad'),'order','sweep');
  }
  if(v.doorOpen)return hot(l('Fermer la porte','Close door'),'door');
  if(chart.air&&v.airborne)return hot(l('Autopilote','Autopilot'),'go',null,'KeyO');
  if(cargo?.present&&!s.detached){
   if(c.phase==='parked'&&!(s.departed&&sim.atHome()))return hot(l('Charger le M577','Load M577'),'cargo',null,'KeyK');
   if(c.phase==='secured'&&!sim.atHome()&&!s.returning)return hot(l('Déployer le M577','Deploy M577'),'cargo',null,'KeyK');
   if(c.phase==='deployed')return hot(l('Descendre','Disembark'),'leave',null,'KeyE');
  }
  if(s.crew.some(m=>!m.aboard))return hot(l('Rappeler l’escouade','Recall squad'),'order','rally');
  if(sim.atHome()&&s.departed){
   if(c?.location==='hangar'&&c.locked)return hot(l('Décharger le M577','Unload M577'),'cargo',null,'KeyK');
   return sim.model().remote?hot(l('Clore','End patrol'),'finish'):hot(l('Descendre','Disembark'),'leave',null,'KeyE');
  }
  if(stop&&stop.id!==chart.pads[0].id)return hot(l('Rentrer','Return'),'return',null,'KeyR');
  return hot((chart.air?l('Vol vers ','Fly to '):l('Vers ','Go to '))+pad(sim.destination()),'go',null,'KeyO');
 }
 function perform(a,input=null){
  if(!a)return;
  if(a.action==='claws'){
   const codes=a.arg==='shove'?['shove']:a.arg==='press'?['hitL','hitR']:[a.arg+'L',a.arg+'R'];
   for(const k of codes){
    if(input)input[k]=true;
    else{touchKey('ld-'+k,true);touchKey('ld-'+k,false);}
   }
  }
  else if(a.action==='fieldKit'){touchKey('KeyY',true);touchKey('KeyY',false);}
  else if(a.action==='finish')finish(false);
  else if(a.action==='menu')menu();
  else if(a.action==='deckPlan')deckPanel?.open();
  else if(a.action==='seat'&&a.arg===2&&sim.model().shape==='apc'){
   if(s.camera!=='cockpit')s.camera='cockpit';send('seat',2);
  }else if(a.action==='seat'&&a.arg===0){send('seat',0);}
  else if(a.action==='horizon')enterOrbit?.();
  else send(a.action,a.arg??undefined);
 }
 function act(label,action,arg,props={}){
  return btn(label,()=>{hide();perform(hot(label,action,arg));},{'data-action':action,...props});
 }
 function menu(){
  const v=sim.body(),q=sim.model(),role=sim.role(),b=sim.available,aboard=s.seat,driver=sim.pilot(),target=sim.destination();
  const group=(title,kids)=>h('section',{},h('h3',{},title),h('div',{cls:'flight-actions'},kids.filter(Boolean)));
  const head=primary(),scan=act(l('Balayage','Scan')+' · M','scan');
  const permission=enterOrbit&&chart.nested&&sim.atHome()?flightPermit(sim):null;
  const nav=group(l('Navigation','Navigation'),[
   permission?btn([h('b',{},keyName('KeyN')+' · '+l('Vol planétaire','Planetary flight')),
    h('small',{},permission.ok?(permission.hasAPC?l('M577 arrimé','M577 secured'):l('Soute vide','Empty bay')):flightReason(permission.reason,opt.lang!=='en'))],
    enterOrbit,{'data-flight-real':'',cls:'item',disabled:!permission.ok}):null,
   ...chart.pads.filter(d=>!(sim.active()==='apc'&&d.id==='home')).map(d=>act(pad(d)+' · '+Math.round(distance(v,d))+' m','destination',d.id,{cls:d===target?'sel':''})),
   aboard?act(l('Rejoindre','Fly or drive to')+' · '+pad(target),'go',undefined,{cls:'main'}):null,
   aboard&&activeMain()&&chart.air&&!v.airborne?act(l('Contrôles','Preflight'),'check'):null,
   driver&&activeMain()&&chart.air&&!v.airborne?act(l('Décoller à la main','Launch manually'),'launch'):null,
   driver&&v.airborne?act(v.gearDown?l('Rentrer le train','Gear up'):l('Sortir le train','Gear down'),'gear'):null,
   aboard?act(l('Rentrer','Return'),'return'):null,aboard?act(l('Arrêt','Stop'),'brake'):null,scan,
   ...(!aboard?[]:['manual','assist','auto'].map(k=>act(t(k),'helm',k,{cls:v.helm===k?'sel':''})))
  ]);
  const stations=group(l('Postes et accès','Seats and access'),[
   nearbyCabin(sim)?act(l('Entrer à pied','Enter on foot')+' · '+keyName('KeyI'),'walkIn',nearbyCabin(sim)):null,
   deckPanel&&aboard?act(l('Plan des ponts','Deck plans'),'deckPlan'):null,
   sim.flightDeck?.available?act(keyName('KeyI')+' · '+l('Tableau de bord','Instrument panel'),'flightDeck','toggle'):null,
   ...(!aboard?['main',...(cargo?.ready?['apc']:[])].map(u=>act(l('Rejoindre ','Walk to ')+sim.spec(u).name,'walkTo',u)):[]),
   ...(aboard?q.seats.map((seat,i)=>{
    const who=occupant(s,sim.active(),i);
    return act((i+1)+' · '+(who?.name??(who?l('Civil','Civilian'):t(seat.role))),'seat',i,{cls:s.seat.index===i?'sel':'',disabled:!!who&&who!==sim.drive?.pilot||s.seat.index===i||sim.ship?.aboard()&&!sim.ship.inBridge()});
   }):[]),
   aboard&&role!=='cabin'&&!q.remote&&!sim.deck.cabs[sim.active()].slim&&!sim.ship?.aboard()?act(l('Circuler à bord','Walk cabin'),'cabin'):null,
   aboard&&!q.remote?act(l('Porte','Door')+' · '+Math.round(v.door*100)+' %','door'):null,
   aboard&&!q.remote?act(l('Descendre','Disembark'),'leave'):null,
   act(l('Vue','View')+' · '+t(s.camera),'camera'),aboard?act(l('Phares','Lights'),'lights'):null
  ]);

  const bay=cargo?group('M577 · '+t(cargo.state.phase),[
   act(l('Manœuvre complète','Full cycle'),'cargo'),act(l('Étape suivante','Next step'),'cargoStep'),cargo.state.controlled?act(l('Suspendre','Suspend'),'cargo','halt'):null,
   cargo.ready?act(l('Rejoindre la ligne','Return to ramp'),'align'):null,
   !cargo.state.locked&&!cargo.state.controlled?act(l('Autoriser le départ à vide','Authorise empty flight'),'detach',undefined,{cls:'bad'}):null
  ]):null;
  const squad=s.crew.length&&sim.field?group(l('Escouade','Squad')+' · '+s.crew.filter(m=>m.aboard).length+'/'+s.crew.length,[
   ...ORDERS.map(k=>act(t(k),'order',k,{cls:s.order===k?'sel':''})),cargo?.ready?act(l('Rappel dans le Cheyenne','Rally in Cheyenne'),'order',{unit:'main',order:'rally'}):null,
   cargo?.ready?act(l('Rappel dans le M577','Rally in APC'),'order',{unit:'apc',order:'rally'}):null]):null;
  const utility=group(l('Services locaux','Local services'),[
   act(l('Fret','Freight')+' · '+s.shipments.filter(o=>o.location===sim.active()).length+'/'+q.cargo,'freight'),
   act(l('Secourir / déposer','Rescue or drop off'),'passenger'),
   act(l('Réparer','Patch')+' · '+v.kits,'patch'),act(l('Ravitailler','Resupply'),'service'),act(l('Exercice','Drill')+(s.drill?' ✓':''),'exercise'),
   b.fire?act(l('Recharger','Reload')+' · '+v.belts,'reload'):null
  ]);
  const jobs=manifest.menu();

  const codes=loaderCodes(opt),kbd=a=>keyName(codes.get(a));
  const loaderGuide=sim.loader?h('section',{cls:'flight-guide'},
   h('h3',{},l('P-5000 · Manutention','P-5000 · Handling')),
   h('p',{},l('Fermer / ouvrir','Close / open')+'  ·  '+l('G','L')+'  '+kbd('closeL')+' / '+kbd('openL')+'  ·  '+l('D','R')+'  '+kbd('closeR')+' / '+kbd('openR')),
   h('p',{},l('Lever / baisser','Raise / lower')+'  ·  '+l('G','L')+'  '+kbd('upL')+' / '+kbd('downL')+'  ·  '+l('D','R')+'  '+kbd('upR')+' / '+kbd('downR')),
   h('p',{},kbd('up')+' / '+kbd('down')+'  ·  '+l('Les deux bras','Both arms')),
   h('p',{},l('Clic gauche ou droit pour frapper. Alterner les coups ou frapper ensemble.',
    'Left and right click strike. Alternate or hit with both.')),
   h('p',{},kbd('shove')+'  ·  '+l('Pousser ou projeter','Push or throw')+'   /   '+kbd('tool')+'  ·  '+l('Outil','Tool')),
   h('p',{},l('LB / RB changent la prise. Croix haut / bas pour lever et baisser, en diagonale pour isoler un bras.',
    'LB / RB toggle grip. D-pad up / down lifts, diagonal selects one arm.')),
   h('p',{},l('LT / RT frappes, A poussée, Y outil, X descendre, R3 caméra.',
    'LT / RT blows, A push, Y tool, X disembark, R3 camera.')),
   h('p',{},l('À l’arrêt devant les deux poignées, fermez les pinces. Après la prise, soulevez et suivez le marquage. Relâchez après la descente. Le bâti D demande des vérins de force sur le P-5000.',
    'Stop before the lugs, close the claws and wait for contact. Hoist and follow the marks. Lower before releasing. Frame D needs the high-torque rams on the P-5000.')),
   aboard?act(l('Recommencer le parcours','Restart course'),'worksite'):null
  ):null;
  const hints=h('div',{cls:'flight-guide'} ,h('b',{},l('Commandes','Controls')),
   sim.ship?h('p',{},l('I pour quitter le siège ou lire les plans. E face à un pupitre. T permet de reprendre la barre depuis l’allée de la passerelle. À la manette, utilisez la croix haut et X.','I to leave your seat or view plans. E to use a console. T to retake the helm from the bridge aisle. Use D-pad up and X on a controller.')):null,
   sim.turret?.active?h('p',{},l('Tourelles · G change de poste, I ou clic droit règle le zoom, N active l’aide, J verrouille le tir et R recharge. À la manette, utilisez la croix, LT et RT.','Turrets · G switches mount, I or right click adjusts zoom, N toggles assist, J locks fire and R reloads. On gamepad use D-pad, LT and RT.')):null,
   sim.boarding?h('p',{},l('I ou croix haut à la trappe pour entrer à pied. X ou LT + croix haut depuis un siège. E pour agir. Le palier dessert le cockpit par cinq marches et la soute par une échelle. Attendez l’arrêt de la rampe et le dégagement du M577.','I or D-pad up at the hatch to board on foot. X or LT + D-pad up to leave your seat. Use E to interact. Climb five steps to the cockpit or face aft for the ladder. Wait for the ramp to stop and for the M577 to clear the bay.')):null,
   sim.flightDeck?.available?h('p',{},l('I · Instruments. Choisissez avec les flèches et Entrée ou la croix et A. V montre les touches, F agrandit les écrans. En vol automatique, la commande Relève permet de rejoindre le poste arrière.','I · Instruments. Use arrows and Enter or the D-pad and A. V shows the keys, F enlarges each screen. In automatic flight, Handover lets you move to the rear station.')):null,
   sim.drive?.aboard?h('p',{},l('Conduite M577 · I ouvre le pupitre. Cliquez sur les sélecteurs ou utilisez la croix puis A. À l’arrêt, Relève confie le volant à un Marine embarqué. En cabine, E devant la porte, le casier, les écrans ou la tourelle permet d’interagir.','M577 driver · I opens the panel. Tap a switch or use the D-pad and A. When stopped, Relief assigns a Marine on board. In the cabin, press E at the side door, locker, monitors or turret.')):null,
   h('p',{},[...'WASD'].map(k=>keyName('Key'+k)).join(' ')+' · '+l('mouvement','move')+'   /   '+l('Espace et Ctrl · montée et descente','Space and Ctrl · climb and descend')),
   h('p',{},'E · '+l('accès','access')+'   /   T · '+l('poste','seat')+'   /   B · '+l('vue','camera')+'   /   K · '+l('soute','bay')+'   /   Y · '+l('vitesse du temps','time rate')),
   h('p',{},'V · '+l('destination','destination')+'   /   O · '+l('autopilote','autopilot')+'   /   R · '+l('retour','return')+'   /   '+keyName('ShiftLeft')+' · '+l('poussée','boost')),
   h('p',{},l('Au poste 3 du M577, choisissez le Marine avec ← → et un ordre avec ↑ ↓. Entrée transmet, C change d’écran. À la manette, utilisez la croix, A, Y et le clic du stick gauche pour le zoom.','In M577 seat 3, use ← → for the recipient and ↑ ↓ for orders. Press Enter to transmit and C to switch displays. On a controller use the D-pad, A, Y and click the left stick for zoom.')));
  sheet(l('Poste de bord','Operations panel')+' · '+q.serialLabel,h('div',{cls:'flight-board'},[
   h('div',{},loaderGuide,nav,bay,utility,jobs),h('div',{},stations,squad,sim.loader?null:hints)
  ]),[btn(head.label,()=>{hide();perform(head);},{cls:'main','data-guided':''}),btn(l('Options','Options'),options),
    !b.end?btn(l('Clore la patrouille','End patrol'),()=>finish(false),{'data-end':''}):btn(storage?l('Appeler les secours','Request rescue'):l('Arrêter l’exercice','End drill'),confirmAbort,{cls:'bad','data-abort':''}),
    storage?btn(l('Sauver et quitter','Save and quit'),title,{'data-save-patrol':''}):btn(l('Menu principal','Main menu'),title)],960);
 }
 function confirmAbort(){
  if(!storage){finish(true);return;}
  sheet(l('Dépannage','Rescue'),h('p',{},l('L’équipe revient au porteur. Deux jours passent et le matériel utilisé reste décompté. Un M577 laissé au sol pourra être rapatrié depuis le parc.','The team returns to the carrier. Two days pass, used supplies stay spent. Recover a stranded APC from the flight deck.')),
   [btn(l('Appeler les secours','Call rescue'),()=>finish(true),{cls:'bad','data-rescue':''}),btn(l('Annuler','Cancel'),menu)],510,menu);
 }
 const activeMain=()=>sim.active()==='main';
 function renderKeys(){
  const main=primary(),table=[main,hot(t(s.camera),'camera',null,'KeyB'),hot(l('Commandes','Controls'),'menu',null,'Tab')];
  if(deckPanel&&s.seat&&!s.transfer){
   if(sim.ship.aboard()){
    if(main.action!=='deckPlan')table[1]=hot(l('Plan','Plans'),'deckPlan',null,'KeyI');
   }else table.splice(1,0,hot(l('Circuler','Walk decks'),'cabin',null,'KeyI'));
  }
  const entry=nearbyCabin(sim);
  if(sim.deck.exposed())table.splice(1,0,hot('Kit','fieldKit',null,'KeyY'));
  if(entry)table.splice(1,0,hot(l('À pied','On foot'),'walkIn',entry,'KeyI'));
  else if(sim.boarding&&s.seat?.index>=0&&!s.transfer)table.splice(1,0,hot(l('Circuler','Walk cabin'),'cabin',null,'KeyX'));
  if(enterOrbit&&chart.nested&&sim.atHome()&&sim.pilot())table.push(hot(l('Vol planétaire','Planetary flight'),'horizon',null,'KeyN'));
  if(sim.flightDeck?.available)table.splice(2,0,hot(l('Instruments','Displays'),'flightDeck','open','KeyI'));
  const sig=JSON.stringify(table);if(sig===signature)return;signature=sig;
  keys.replaceChildren(...table.map(({label,action,code,arg},i)=>btn([code?h('kbd',{},code==='Tab'?'Tab':keyName(code)):null,h('span',{},label)],()=>perform(hot(label,action,arg)),{cls:i===0?'main':'','data-patrol-action':action})));
 }
 function setText(el,t){if(el.textContent!==t)el.textContent=t;}
 function update(force=false){
  if(!force&&s.time-last<.084)return;last=s.time;
  manifest.update();deckPanel?.update();
  const commandShown=command?.update(),driving=driverPanel?.update(),gunner=gunnerPanel?.update();
  if(consolePanel?.update()||commandShown||driving||gunner)return;
  const q=sim.model(),v=sim.body(),c=cargo?.state,zone=sim.zone(),foot=sim.deck.exposed(),role=sim.role(),b=sim.destination(),anchor=s.seat?v:s.player;
  const seated=!!s.seat&&!s.transfer;
  if(instrument){if(seated)instrument.show(sim.loader,v);else instrument.hide();}
  const ground=chart.depth?-v.altitude:sim.active()==='main'&&chart.air?v.altitude:v.y;
  const health=q===sim.spec('apc')?v.hp/3:v.systems.hull;
  const step=c?.controlled?' · '+Math.round((c.securing?c.lockProgress:c.phase==='lifting'?c.lift:c.progress)*100)+' %':'';
  setText(id,q.serialLabel+'  /  '+t(role)+'  ·  '+t(sim.activity));
  if(!foot)setText(detail,(c?t(c.phase)+step+'   /   ':'')+(s.seat?t(v.helm)+' · ':'')+'×'+s.rate);
  const recent=s.radio.at(-1),line=recent&&s.time-recent.t<4&&recent.key!=='mountShot'?t(recent.key)+(recent.order?' · '+t(recent.order):''):'';
  setText(radio,line);radio.hidden=!line;
  setText(head,zone&&!s.seat?pad(zone):pad(b)+'   '+Math.round(distance(anchor,b))+' m');
  const angle=wrap(Math.atan2(b.x-anchor.x,b.z-anchor.z)-anchor.yaw);
  marker.style.setProperty('--bearing',(-angle)+'rad');marker.hidden=!s.seat;
  const op=sim.field,firearm=op?.arsenal,live=foot&&firearm.equipped&&!op.player.holstered;
  let man='';
  if(foot){
   const info=readArms(op,opt.lang,keyName),p=op.player;
   const name=live?WEAPON_NAMES[firearm.active]:phrase('handFree',opt.lang);
   setText(detail,[name,live&&info.extra,live&&op.smartMount?keyName('AltLeft')+' · '+phrase('sg_'+op.smartMount.state,opt.lang):''].filter(Boolean).join('   /   '));
   if(['recoverWeapon','recoverBolt','recoverMagazine'].includes(p.prompt)){
    man=keyName('KeyE')+' · '+phrase('p_'+p.prompt,opt.lang);
    if(p.groundItem)man+=' · '+WEAPON_NAMES[p.groundItem.weapon];
   }else if(info.tool)man=info.tool.label+'   '+Math.round(info.tool.progress*100)+' %';
   else if(live)man=keyName('KeyR')+' · '+phrase('kReload',opt.lang)+'   /   '+keyName('Backspace')+' · '+phrase('kDropWeapon',opt.lang);
  }
  const systems=sim.ship?.state;
  if(sim.ship?.aboard()){
   const active=[['guard',l('Garde','Guard')],['trim',l('Éco','Eco')],['watch',l('Veille','Watch')]].filter(([k])=>systems[k]>0).map(([k,n])=>n+' '+Math.ceil(systems[k])+' s');
   setText(detail,active.length?active.join('   /   '):q.name+'  ·  '+t(v.helm));
   man=l('I · plan   E · action   Ctrl · ramper   T · barre depuis A','I · plans   E · use   Ctrl · crawl   T · helm from A');
  }
  const bay=boardingDisplay(sim,l,t);
  if(bay){
   setText(detail,bay.detail);man=bay.hint;marker.hidden=true;
   setText(head,sim.s.player.local.y.toFixed(2)+' m   /   '+l('cabine','cabin'));
  }
  const readings=foot?[['HP',Math.round(s.player.health)],['M3',Math.round(s.player.armor)],[l('MUN','RDS'),live?firearm.state.loaded[firearm.active]??'—':'—'],[l('RÉS','RES'),live?firearm.state.reserve[firearm.active]??'—':'—']]:
   [[l('Coque','Hull'),Math.round(health)+'%'],[l('Carb.','Fuel'),Math.round(v.fuel)+'L'],['km/h',Math.round(v.speed*3.6)],[(role==='gunner'?l('MUN','RDS'):chart.depth?'DEP':'ALT'),role==='gunner'?v.rounds:Math.round(ground)+'m']];
  readings.forEach(([label,n],i)=>{
   if(!meters.children[i])meters.append(h('div',{},h('small',{}),h('b',{})));
   setText(meters.children[i].firstChild,label);setText(meters.children[i].lastChild,n);
  });
  const a=v.lost?t('lost'):v.hit>0?t('impact')+' / '+String(v.damaged??''):v.fuel<q.tank*.1?l('Réserve basse','Low fuel'):v.doorOpen?t('door'):'';
  setText(alert,a);alert.hidden=!a;aim.hidden=!bay&&!sim.ship?.aboard()&&role!=='gunner'&&!(live&&s.camera==='cockpit'&&!(op.player.aiming&&op.optic));
  const log=s.shipments.concat(s.evacuees).find(p=>p.location===sim.active());
  const guide=touchDevice?l('Glisser pour diriger','Drag to steer'):l('Entrée · action   E · accès   T · siège   Tab · pupitre','Enter · action   E · hatch   T · seat   Tab · controls');
  setText(hint,man?man:sim.loader&&seated?keyName('KeyF')+' · '+l('Feux','Lights')+'   /   '+keyName('KeyH')+' · '+l('Réparer','Repair'):log?(log.units?l('Fret','Cargo'):l('Secours','Rescue'))+' → '+pad(chart.byId(log.to)):guide);
  renderKeys();
 }
 if(touchDevice){
  const area=div('flight-thumb');
  for(const [label,code] of [['↑','Space'],['↓','ControlLeft'],['◎','Mouse0'],['E','KeyE']]){
   const release=()=>touchKey(code,false);
   area.append(h('button',{type:'button',on:{pointerdown:e=>{e.currentTarget.setPointerCapture(e.pointerId);touchKey(code,true);},pointerup:release,pointercancel:release}},label));
  }
  root.append(area);
  if(instrument){
   const extra=div('flight-thumb ld-enter');
   for(const [label,k] of [['⇉','ld-shove'],['F','KeyF'],['✳','ld-tool'],['E','KeyE']]){
    const release=()=>touchKey(k,false);
    extra.append(h('button',{type:'button',on:{
     pointerdown:e=>{e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);touchKey(k,true);},
     pointerup:release,pointercancel:release}},label));
   }
   root.append(extra);
  }
 }
 update(true);
 return {menu,primary,perform,update,deckPlan:deckPanel?.open,flightInput:consolePanel?.input,commandInput:command?.input,driveInput:driverPanel?.input,turretInput:gunnerPanel?.input,dispose(){consolePanel?.dispose();command?.dispose();driverPanel?.dispose();gunnerPanel?.dispose();root.remove();}};
}
