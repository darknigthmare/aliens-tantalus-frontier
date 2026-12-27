// V217 — Words, sounds and head of the field machines, for the screens of the game. The rules live in src/spee/game/vehicles.mjs.
import {RIDES,HEAT_MAX} from '../../src/spee/game/vehicles.mjs';
import {createRideBay,bayBox} from '../../src/spee/rendering/ride-bay.mjs';
export function createVehiclesMode({T,L,audio,say,opt}){
 const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),name=id=>RIDES[id][opt.lang==='en'?'en':'fr'];let bay=null,site=null,told=0;
 return {
  // --- Field
  // The eyes stay free in the seat but the neck has its limits, and the head turns with the hull.
  look(op,look,yaw0,seat0){
   const p=op.player,S=op.rig.spec.seats[p.seat],v=op.rig.ride,c=v.yaw+S.yaw;
   if(seat0!==p.seat||!this.in){look.yaw=c;look.pitch=p.seat==='drive'?-.12:0;}else{const d=wrap(look.yaw+(p.seat==='gun'?0:v.yaw-yaw0)-c);look.yaw=c+Math.max(-S.range,Math.min(S.range,d));look.pitch=Math.max(S.up[0],Math.min(S.up[1],look.pitch));}
   this.in=true;p.yaw=look.yaw;p.pitch=look.pitch;
  },
  step(op,dt){
   const v=op.rig.ride,p=op.player,k=Math.abs(v.speed)/op.rig.spec.top;if(!p.vehicle)this.in=false;
   audio.motor(v.on?v.id:null,.12+k*.75+Math.max(0,v.accel)*.02,Math.max(0,v.accel)/op.rig.spec.pull,p.vehicle?null:v);
   if(Math.abs(v.slip)>1.1)audio.play('ride_skid');if(p.vehicle&&p.seat==='sensor'&&v.sweep>.9)audio.play('work_probe');
   if(p.pouring)audio.play('ride_pour');if(p.fixing==='hull')audio.play('weld');else if(p.fixing)audio.play('ride_wrench');if(p.prompt==='vh_winch'&&p.reach>.3)audio.play('ride_winch');if(p.prompt==='vh_hitch'&&p.use>0)audio.play('ride_wrench');
  },
  stop(){audio.motor(null);this.in=false;},
  event(e,op){
   const at=e.x!==undefined?e:null;switch(e.type){
    case'rideDoor':audio.play('ride_door',at);return true;case'rideShot':audio.play('ride_gun');return true;case'rideBelt':audio.play('done_case');return true;
    case'rideHeat':audio.play('refuse');say(null,L('vh_hot'),2);return true;case'rideCrash':audio.play('thud');audio.play('ride_crash');return true;case'rideHurt':audio.play('ride_hit',e.from);return true;case'rideHit':audio.play('thud');audio.play('screech',e);return true;
    case'rideDry':audio.play('refuse');say(null,L('vh_dry'),3);return true;case'rideMoving':say(null,L('vh_moving'),1.8);return true;case'rideCan':audio.play('ride_can',at);return true;case'rideFuel':audio.play('done_wheel',at);return true;case'rideFixed':audio.play('done_case',at);return true;
    case'rideHitch':audio.play('ride_can',at);return true;case'rideLoaded':audio.play('thud');say(null,`${L('vh_loaded')} — ${e.count} / 3`,2.6);return true;case'ridePing':audio.play('ping',1.2);return true;case'rideLamps':audio.play('panel');return true;case'rideMate':audio.play('step',true);return true;
    case'vehicle':if(e.on&&op.time-told>1&&!this.once?.has(e.seat)){(this.once??=new Set()).add(e.seat);told=op.time;say(null,L('vh_how_'+e.seat),6);}return false;}return false;
  },
  // The corner of the eye: only what the instruments of that seat already show.
  corner(op){const v=op.rig.ride,p=op.player;return p.seat==='gun'?[name(v.id),`${v.rounds} · ${Math.round(v.heat/HEAT_MAX*100)} %`]:[name(v.id),L('vh_seat_'+p.seat)];},
  signature(op){const v=op.rig.ride;return [v.id,op.player.seat,v.rounds,Math.round(v.heat/5)].join();},
  // --- Hangar
  verb(fx,q){const [what,id]=fx.act;if(what==='ride')return q.state==='on'?`${name(id)} — ${L('vh_ready')}`:`${L('vh_key')} ${name(id)}`;if(q.state==='sound')return `${name(q.id)} — ${L(what==='ridefuel'?'vh_fullT':'vh_soundT')}`;return `${L(what==='ridefuel'?'vh_fill':'vh_mend')} ${name(q.id)} (${q.cost} ${L('req')})`;},
  plate(fx,facts){
   const [what,id]=fx.act;if(what==='rides')return {tone:'ask',top:.08,lines:[[L('vh_pool'),.66,'b']]};const q=facts(fx),u=q.unit;
   if(what==='ride')return {tone:q.state==='on'?'go':u.fit?'ask':'no',top:.02,lines:[[`${name(id)}  ${RIDES[id].tag}`,.14,'b'],[L('vh_role_'+id),.09,'dim'],[L('vh_role2_'+id),.09,'dim']],barsAt:.5,bars:[[u.hull,L('vh_hullT')],[u.engine,L('vh_engineT')],[u.fuel/RIDES[id].tank*100,L('vh_fuelT')]]};
   const k=what==='ridefuel'?u.fuel/RIDES[q.id].tank*100:u.state;return {tone:q.cost?'ask':'go',top:.04,lines:[[name(q.id),.24,'b'],[q.cost?`${q.cost} ${L('req')}`:L(what==='ridefuel'?'vh_fullT':'vh_soundT'),.18]],barsAt:.72,bars:[[k,L(what==='ridefuel'?'vh_fuelT':'vh_stateT')]]};
  },
  enterHub(view,career,things,plate,to){this.stop();bay=createRideBay(T,{pool:()=>career.motorPool(),plate,fixtures:things});view.root.add(bay.root);site=to;const box=bayBox(career.motorPool().pick);site.boxes.push(box);bay.box=box;},
  hub(dt,time,walker,career){if(!bay)return;bay.update(dt,time,{aimed:walker.player.device??null,use:walker.player.use??0});const b=bayBox(career.motorPool().pick);bay.box.min=b.min;bay.box.max=b.max;if(walker.player.device?.kind==='ridearc'&&walker.player.use>0)audio.play('weld');},
  leave(){bay?.dispose();bay=null;this.stop();this.once?.clear();}
 };
}
