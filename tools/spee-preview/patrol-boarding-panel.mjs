import {distance} from '../../src/spee/game/patrol-chart.mjs';
export const boardingNames={
 walkGuided:['Interrompre la marche','Stop walking'],
 bayStop:['Immobiliser le transport au sol','Land and stop first'],
 bayMoving:['Rampe en mouvement · accès fermé','Ramp moving · access closed'],
 bayFull:['M577 en soute · accès fermé','M577 in bay · access closed'],
 clearRamp:['Remonter au palier par l’échelle','Climb back to the landing first'],
 rampFoot:['Plateforme libre','Ramp clear'],galleryFoot:['Palier de soute','Cargo landing'],
 loweringFoot:['Descente','Descending'],climbing:['Remontée','Ascending'],
 walkUp:['Grimper au palier','Climb to landing'],walkDown:['Descendre en soute','Enter cargo bay'],
 checkingJaw:['Contrôle de la pince','Checking restraint'],jawReady:['Pince contrôlée','Restraint checked'],
 jawsReady:['Quatre pinces contrôlées','All four restraints checked'],jaw:['Contrôler la pince','Check restraint'],
 sideExit:['Sortir du transport','Leave transport'],bayConsole:['Actionner la rampe','Operate ramp'],
 bayPause:['Arrêter la rampe','Halt ramp'],bayResume:['Reprendre la manœuvre','Resume ramp'],recheck:['Tester à nouveau','Test again'],
 servicePoint:['Réparer la coque','Patch hull'],stairs:['Gravir les 5 marches','Climb the 5 steps'],
 findLadder:['Échelle à l’avant','Ladder forward'],findAccess:['Échelle au centre','Ladder at centre'],
 pilotSeat:['Piloter','Take control'],rearSeat:['Poste arrière','Rear station']
};
export function nearbyCabin(sim){
 if(!sim.boarding||sim.s.seat||sim.s.transfer||sim.s.walkTo||sim.freight.held())return null;
 const n=sim.deck.nearest();
 return n&&sim.boarding.supports(n.unit)&&distance(sim.s.player,n.at)<3.05?n.unit:null;
}
export function boardingInput(sim,i,{hit,H,P},send){
 if(!sim.boarding||sim.s.transfer)return false;
 if(!sim.s.seat){
  if(!(hit('KeyI')||H(12)))return false;
  const u=nearbyCabin(sim);if(!u)return false;
  i.inspect=i.use=i.usePressed=false;send('walkIn',u);return true;
 }
 if(sim.s.seat.index>=0&&(hit('KeyX')||P(6)&&H(12))){
  send('cabin');return true;
 }
 return false;
}
export function boardingDisplay(sim,l,t){
 const a=sim.boarding;
 if(!a?.gallery())return null;
 const {ramp,inspected}=a.state,c=sim.cargo?.state;
 const feet=sim.s.player.local;
 const left=inspected.toString(2).split('1').length-1;
 const f=a.focus(),p=a.jaw;
 const key={pilot:'pilotSeat',copilot:'rearSeat',hatch:'sideExit',up:'walkUp',down:'walkDown',jawReady:'recheck'}[f]??f;
 const label=t(key)+(p!==null?' 0'+(p+1):'');
 const detail=(a.step?l('Marche ','Step ')+a.step+' / 5':ramp?l('Plateforme','Ramp'):l('Palier','Landing'))+
  (c?'  ·  '+(c.controlled?t(c.phase)+' '+Math.round((c.securing?c.lockProgress:c.phase==='lifting'?c.lift:c.progress)*100)+' %':
    c.locked?l('M577 arrimé','M577 secured'):l('Pinces ','Restraints ')+left+' / 4'):'');
 const progress=a.busy&&!a.state.guide?'  '+Math.round(a.progress*100)+' %':'';
 const hint=a.busy?label+progress:ramp?(f==='findLadder'?l('Échelle avant','Forward ladder')+'  '+Math.hypot(feet.x,feet.z-3.76).toFixed(1)+' m'+
   (c&&left<4?l('   /   viser une pince','   /   face a restraint'):''):label+progress):
   a.step?l('Face · pilote    droite · copilote','Ahead · pilot    right · second seat'):
   l('Avant · cockpit    arrière · soute    droite · sortie','Forward · cockpit    aft · bay    right · exit');
 return {label:label+progress,hint,detail,busy:a.busy};
}
