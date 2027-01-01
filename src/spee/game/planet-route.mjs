// Bearings are great-circle directions from the listener. UI and map use
// true north. The marker and weapon simulation use the current local axes.
import {validDirection,direction} from './planet-datum.mjs';
import {MINERALS} from './planet-survey.mjs';
import {armProfile} from '../core/armory.mjs';
const ok={ok:true},deny=reason=>({ok:false,reason});
const clean=(s,backup)=>typeof s==='string'&&s.trim()?s.replace(/[\x00-\x1f]/g,' ').slice(0,116):backup;
const mark=(id,kind,point,fr,en)=>({id,kind,...direction(point),fr,en});

export function createSurfaceRoute({s,domain,field,motors,actor,guide}){
 const {t}=domain;
 let open=false,index=0;
 function waypoints(extras=false){
  const at=(a,id,kind,fr,en)=>mark(id,kind,domain.where(a),fr,en);
  const a=[at(motors.door('ship'),'home','ship','Sas de la navette','Dropship hatch')];
  if(motors.present())a.push(at(domain.parked(s.apc)?s.apc:motors.door('apc'),'carrier','apc','Sas M577','M577 hatch'));
  for(const p of s.survey.beacons)a.push(at(p,'beacon-'+p.id,'beacon','Balise '+p.id,'Beacon '+p.id));
  if(domain.land.track)a.push(domain.land.track.entry);
  if(extras){
   for(const m of s.crew)if(!m.aboard)a.push(at(m,'crew-'+m.id,'crew',m.name,m.name));
   for(const q of field.arsenal.dropped){
    const name=armProfile(q.weapon)?.name??q.weapon;
    a.push(at(q,'weapon-'+q.id,'weapon','Arme · '+name,'Weapon · '+name));
   }
   for(const q of field.instrumentRig.items)if(q.point)a.push(at(q.point,'tool-'+q.id,'tool',q.fr,q.en));
  }
  return a.concat(t.discoveries);
 }
 function describe(q){
  if(!q)return null;
  const r=domain.route(actor(),q);return {...q,...r,arrived:r.distance<4};
 }
 function destination(){
  if(!t.target)return null;
  const task=!t.target.track&&guide?.(t.target,actor());
  if(task)return describe({...t.target,...direction(domain.where(task.point)),kind:'route',objective:task.action});
  const live=t.target.track&&waypoints(true).find(a=>a.id===t.target.track);
  const p=live?{...t.target,...direction(live)}:t.target;
  return describe({...p,kind:'route'});
 }
 function navigate(q){
  if(q===null){t.target=null;open=false;return ok;}
  if(!validDirection(q))return deny('routeInvalid');
  const track=typeof q.track==='string'&&waypoints(true).find(a=>a.id===q.track);
  if(q.track&&!track)return deny('routeInvalid');
  t.target=mark(clean(q.id,'target'),'route',track||q,clean(q.fr,'Destination'),clean(q.en,'Destination'));
  if(track)t.target.track=track.id;
  if(s.facilities?.records.some(a=>a.id===q.id))s.facilities.target=q.id;
  open=false;return ok;
 }
 function landmarks(extras=false){
  const a=waypoints(extras),dest=destination();if(dest)a.push(dest);
  return a.map(x=>({...x}));
 }
 function notice(e){
  let a;
  if(e.key==='geology'){
   const k='finding-'+e.id;
   const prior=t.discoveries.find(m=>m.id===k);
   if(prior)t.discoveries.splice(t.discoveries.indexOf(prior),1);
   if(e.action!=='restore')a=mark(k,'survey',e,e.fr,e.en);
  }
  if(e.key==='survey'&&e.action==='sample'){
   const q=s.survey.samples.find(b=>b.id===e.id);
   if(q){const [fr,en]=MINERALS[q.mineral];a=mark('sample-'+q.id,'survey',q,fr,en);}
  }
  if(!a)return;
  t.discoveries.unshift(a);if(t.discoveries.length>96)t.discoveries.pop();
 }
 function command(id){
  if(id==='routeMenu'){open=!open;index=0;return ok;}
  if(id==='routeClear')return navigate(null);
  if(id==='routeBack'){open=false;return ok;}
  if(!open)return deny('routeInvalid');
  const keys=waypoints(true);
  if(id==='routeNext'){index=(index+1)%keys.length;return ok;}
  if(id==='routeFollow'){
   const p=keys[index]??keys[0];
   const r=navigate({...p,id:'route-'+p.id});
   if(r.ok)t.target.track=p.id;
   return r;
  }
  return deny('unknown');
 }
 function read(){
  const list=open?waypoints(true):null;
  return {open,target:destination(),choice:list?describe(list[index]??list[0]):null,total:list?.length??0,
   metres:t.metres,shifts:t.shift};
 }
 return {landmarks,navigate,destination,notice,command,read,get open(){return open;}};
}
