import {orbitalCabinInput} from './orbital-cabin-controls.mjs';
import {cabinInput} from './planet-cabin-controls.mjs';
import {defaultAction} from './navigation-labels.mjs';
import {bound,wrap} from '../../src/spee/game/orbital-mechanics.mjs';

export function createSpaceControls({G,sim,look,opt,menu,send,recenter,aimed,toggleHud,changeCamera}){
 let yaw=0,pitch=0,mode='',zoom=1;
 const reset=()=>{yaw=pitch=look.yaw=look.pitch=0;zoom=1;};
 const camera=()=>({lookYaw:yaw,lookPitch:pitch,zoom});
 function wheel(event){
  if(G.panel||G.fadeBusy||sim.site||sim.flightDeck?.active)return;
  event.preventDefault();
  zoom=bound(zoom*Math.exp(-event.deltaY*.001),.82,4.4);
 }
 function handle(id){
  if(id==='panel')return menu(sim.record?'records':'flight');
  if(id==='trafficPanel')return menu('traffic',{orbital:null});
  if(id==='airlock')return send('traffic',{action:'leave'});
  if(id==='surface')return menu('surface');
  if(id==='system')return menu('system',{star:sim.s.systemId,body:sim.s.bodyId});
  if(id==='nearest')return menu('stars',{star:sim.s.systemId,starGroup:'near'});
  if(id==='targetObject'){
   const q=aimed();
   if(q?.here&&q.point&&sim.body.landable){
    if(!sim.s.plan)send('target',q.point,{quiet:true});
    return menu('surface',{marker:null});
   }
   if(q?.body&&q.body.kind!=='star')return menu('system',{star:sim.s.systemId,body:q.body.id});
   if(q?.star){sim.log.sight(q.star.id);return menu('stars',{star:q.star.id,body:null,starGroup:'seen'});}
   return menu('system',{star:sim.s.systemId,body:sim.s.bodyId});
  }
  if(id==='camera')return changeCamera();
  if(id==='flightDeck')return send(id,'toggle');
  if(id==='recenter')return sim.cabin?.active?send('ocCentre'):recenter();
  if(id==='primary')return handle(defaultAction(sim,opt.lang!=='en')[0]);
  send(id);
 }
 const siteRole=()=>sim.site?.cabin?.station??(sim.site?.turret?.active?'turret':sim.site?.state.role);
 function sync(){
  const role=sim.cabin?.active?'orbitalCabin':sim.traffic?.visitor?'visitor':siteRole()??(sim.s.mode==='manual'||sim.s.mode==='assist'?'pilot':'passenger');
  if(role!==mode){reset();mode=role;}
  return role;
 }
 function mapInput(i,{hit,down,H,P}){
  const s=sim.s,site=sim.site,role=sync(),foot=role==='marine',turret=role==='turret';
  const dx=look.yaw,dy=look.pitch;
  look.yaw=look.pitch=0;
  delete i.yaw;delete i.pitch;
  if(hit('Tab')||H(8)){menu(sim.record?'records':'flight');return;}
  if(hit('F2'))toggleHud();
  if(!site&&orbitalCabinInput(sim,i,{hit,H,P},send,dx,dy))return;
  if(!site&&!s.plan&&s.mode!=='distress'&&hit('KeyU'))return menu('traffic',{orbital:null});
  if(role==='visitor'){
   const v=sim.traffic.visitor;
   if(v.interior&&(down('ControlLeft')||down('ControlRight')||P(1)))i.vertical=-1;
   i.visitYaw=wrap(v.yaw+dx);i.visitPitch=bound(v.pitch+dy,-1.34,1.34);
   if(i.usePressed||hit('Enter')||hit('NumpadEnter')||H(12))send('traffic');
   else if(hit('KeyX')||H(13))handle('airlock');
   else if(i.reload)send('return');
   i.use=i.usePressed=i.fire=i.reload=false;
   return;
  }
  if(site&&cabinInput(site,i,{hit,down,H,P},send,dx,dy))return;
  if(hit('Enter')||hit('NumpadEnter')||H(12)&&!foot){
   handle('primary');i.use=i.usePressed=false;return;
  }
  const freelook=down('AltRight')||P(4)&&role==='pilot';
  if(role==='pilot'&&!freelook){
   i.yaw=wrap(s.yaw+dx);i.pitch=bound(s.pitch+dy,-1.54,1.54);
  }else if(foot){
   const p=site.field.player;
   i.yaw=wrap(p.yaw+dx);i.pitch=bound(p.pitch+dy,-1.44,1.44);
  }else if(turret){
   const v=site.state.apc;
   i.yaw=wrap(v.yaw+v.gun+dx);i.pitch=bound(v.aim+dy,-1.2,1.2);
  }else{
   yaw=wrap(yaw+dx);pitch=bound(pitch+dy,-1.55,1.55);
  }
  i.boost=i.sprint;
  if(site){
   if(i.usePressed){
    send('use');i.use=i.usePressed=false;
    delete i.yaw;delete i.pitch;return;
   }
   i.use=false;
   if(!foot&&(hit('KeyF')||P(6)&&H(15)))send('lights');
   if(hit('KeyK')||H(15)&&!P(6)&&!foot)send(site.cargo?.state.controlled?'pause':site.cargo?.state.phase==='deployed'?'load':'deploy');
   if(!foot&&(hit('KeyT')||H(14)))send('turret');
   if(foot&&['pups','omni'].includes(i.instrument)){
    send(i.instrument==='pups'?'probe':'scan');delete i.instrument;
   }else if(!foot&&(hit('KeyM')||H(13))||foot&&hit('KeyO'))send('scan');
   if(foot){
    if(i.weapon!==undefined&&!i.dropWeapon){
     const id=site.field.availableWeapons[i.weapon];if(id)site.field.switchWeapon(id);
    }else if(i.cycle)send('cycle');
    if(hit('KeyP'))send('probe');
    if(hit('KeyV')){i.flare=false;send('beacon');}
    if((hit('KeyX')||i.order)&&site.state.crew.length){if(!site.state.team.open)send('crewMenu');menu('flight');}
    if(hit('KeyB'))send('siteNext');
   }else if(role==='apc'){
    i.brake=i.aim;
    if(hit('KeyG')||H(5))send(turret?'mount':'engine');
    if(turret&&hit('KeyI'))send('zoom');
    if(hit('KeyB')||H(11))reset();
   }else{
    if(hit('KeyR')||H(3))send('return');
    if(hit('KeyJ'))send('launch','manual');
    if(hit('KeyH'))send('service');
    if(hit('KeyB')||H(11))handle('camera');
   }
   return;
  }
  i.lift=(i.jump?1:0)-(down('ControlLeft')||P(1)?1:0);
  i.bank=(down('KeyQ')?1:0)-(down('KeyZ')?1:0);
  // game-main reverses its side axis after mapping. Physical starboard is
  // negative X on the ground, positive input to the flight helm.
  i.side=-i.side;
  i.brake=i.aim;
  if(hit('KeyT')||H(14))return handle('targetObject');
  if(hit('KeyC'))return handle('nearest');
  if(hit('KeyM'))return menu('surface');
  if(hit('KeyI'))return handle('flightDeck');
  if(hit('KeyB')||H(11))handle('camera');
  if(hit('KeyX'))reset();
  if(hit('KeyY')||H(5))send('warp');
  if(hit('KeyF')||H(15))send('lights');
  if(hit('KeyO')||H(13))send('approach');
  if(hit('KeyP'))send(s.mode==='assist'?'manual':'assist');
  if(hit('KeyJ')||i.usePressed)send(s.mode==='berth'?'undock':'dock');
  if(i.reload)send('return');
  if(i.grenade&&!H(5))send('gear');
  if(hit('KeyH'))send('service');
 }
 return {mapInput,sync,reset,camera,wheel,handle};
}
