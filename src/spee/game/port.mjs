// V215 — Inside the ring port: the quay where the craft is moored, the ring street, three stalls, the freight office, the canteen.
import {indoorSite,propSize} from './site.mjs';
import {fittedBoxes} from './aboard-plan.mjs';
import {setDoorModes} from './devices.mjs';
import {WORLD_OWNER} from './service.mjs';
const PEOPLE=Object.freeze([['oriel','Oriel','docker',2.6,-1.4],['tamsin','Tamsin','merchant',9.7,13.7],['dover','Dover','merchant',13.4,11.7],['brannec','Brannec','clerk',-7.8,12.2],['ilse','Ilse','pilot',1.6,20.6],['marek','Marek','pilot',-2,18.6],['sunniva','Sunniva','docker',-1.8,9]]);
export function createPortSite(worldId,{embargo=false}={}){
 if(worldId!=='SOL'&&!WORLD_OWNER[worldId])throw Error('Unknown port');
 const R=[['quay',0,0,'hangar',['cratebay','powercart',null,null],[]],['dock',-1,0,'services',['locker',null,'crate',null],['workbench']],['ring',0,1,'corridor',[],[]],['market',1,1,'storage',[null,'crate',null,null],[]],['office',-1,1,'control',['crt',null,null,'locker'],[]],['canteen',0,2,'mess',['table','table',null,'table'],['counter','vending']]];
 const site=indoorSite({id:'port-'+worldId,env:'port',rooms:R.map(([id,gx,gz,kind,props,fit])=>({id,gx,gz,kind,props,fit,vent:false})),links:[['quay','ring',1],['quay','dock'],['ring','market',1],['ring','office'],['ring','canteen']].map(([a,b,w])=>({a,b,wide:Boolean(w)})),start:'quay',height:4.2,seed:'port'+worldId});
 site.boxes.push(...fittedBoxes('P'));site.deck='P';site.owner=WORLD_OWNER[worldId]??'weyland_yutani';for(const l of site.lamps)l.flicker=false;setDoorModes(site);
 site.stations=[{id:'mess-hall',x:0,z:23.2}];site.crew=[];site.points=[];site.spots=[];site.spawn={x:0,z:-2.4};
 site.people=PEOPLE.filter(q=>!(embargo&&q[2]==='merchant')).map(([id,name,job,x,z],i)=>({id:'port:'+id,name,job,child:false,look:40+i*6,sex:['tamsin','ilse','sunniva'].includes(id)?'female':'male',x,z}));
 return site;
}
