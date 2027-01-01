// An original SPEE rescue exercise at the two V148 destinations. The room
// plan, names, times and threats below are authored for this simulation.
import {composeMission} from './catalog.mjs';

const point=(id,type,fr,en,detail={})=>({id,stage:id,last:true,type,fr,en,...detail});
export const PALA_MISSION=composeMission('record-katanga','homage','lv-895',[
 point('pala_gate','scan','Identifier le badge de la foreuse 6','Identify drill 6’s tag'),
 point('pala_bus','use','Alimenter le monte-charge de Pala','Power the Pala freight lift'),
 point('pala_tube','take','Prendre la bande du sismographe','Take the seismograph reel'),
 point('pala_watch','hold','Tenir la galerie pendant le pompage','Hold the gallery while the pumps drain it',
  {seconds:29,enemy:'drone',wave:2}),
 point('pala_exit','escort','Conduire les deux géologues au sas','Escort both geologists to the airlock')
],['Katanga · Le puits six','Katanga · Shaft six',
 'Une foreuse tourne depuis deux jours sans répondre. Relevez le dernier quart au registre de Katanga, puis descendez à Pala.',
 'The rig has been running for two days without a reply. Check the last shift on Katanga, then land at Pala.',
 'colony',{drone:2,warrior:1},{year:2202,place:'LV-895',civilians:2,hazard:'emp_storm',sky:'storm'}],
 {homageSite:true,originalExercise:true,mainCampaignAllowed:false,reward:0});

const rooms=[
 ['pad',0,0,'pad',[],{open:true}],['rack',-1,0,'stores'],['change',1,0,'habitat'],
 ['lock',0,1,'services'],['yard',-1,1,'workshop'],['bunks',1,1,'habitat'],
 ['shaft',0,2,'hangar',['breaker','crate','pipes','crate'],{tall:6.7}],
 ['power',-1,2,'generator'],['hoses',-2,2,'services'],['clinic',1,2,'medlab'],['lab',2,2,'lab'],
 ['sump',-2,3,'services'],['aux',-1,3,'storage'],['pit',0,3,'services'],['core',1,3,'lab'],
 ['record',2,3,'control'],['refuge',-2,4,'habitat'],['pump',0,4,'generator'],['deposit',1,4,'stores']
];
const links=[
 ['pad','lock',3.3],['pad','rack'],['pad','change'],['rack','yard'],['change','bunks'],
 ['lock','yard'],['lock','bunks'],['lock','shaft',4],['yard','power'],['bunks','clinic'],
 ['power','shaft'],['power','hoses'],['clinic','shaft'],['clinic','lab'],['lab','record'],
 ['hoses','sump'],['power','aux'],['shaft','pit',3.8],['clinic','core'],['record','core'],
 ['sump','aux'],['aux','pit'],['pit','core'],['sump','refuge'],['pit','pump'],['core','deposit'],['deposit','pump']
];
export function createPalaSite(m,seed,indoorSite,roomDepths){
 const deck=rooms.map(([id,gx,gz,kind,props,options])=>({id,gx,gz,kind,props,...options}));
 const paths=links.map(([a,b,gap])=>({a,b,gap,wide:gap>3}));
 const site=indoorSite({id:m.id,env:m.env,rooms:deck,links:paths,start:'pad',height:3.85,openRooms:['pad'],seed:m.id+seed});
 const at=id=>deck.find(q=>q.id===id);
 const goals=[['lock',1.8,1],['power',-1.6,1.5],['record',1.4,-1.7],['pump',0,0],['refuge',-.7,.8]];
 site.points=goals.map(([room,x,z])=>({x:at(room).x+x,z:at(room).z+z,room}));
 const depth=roomDepths(deck,paths,'pad');
 site.spots=deck.filter(q=>depth.get(q.id)>1).map(q=>({x:q.x,z:q.z,room:q.id,depth:depth.get(q.id)}));
 return site;
}
