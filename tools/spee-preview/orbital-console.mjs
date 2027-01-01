// Same buttons, tactile proxy and gamepad layout as the hangar aircraft.
import {createFlightConsole} from './flight-console.mjs';
import {word,distance,speed,rateLabel,why} from './navigation-labels.mjs';

const labels={
 portCue:['Cible · Vesta','Track Vesta'],padCue:['Cible · sol','Track surface'],launch:['Libérer','Release'],dock:['Amarrer','Dock'],
 go:['Descendre','Descend'],more:['Réglages','Settings'],height:['Garder la hauteur','Altitude hold'],
 align:['Aligner','Align'],suspension:['Frein continu','Hold brake'],safe:['Site praticable','Safe site'],warp:['Cadence','Time scale'],
 systems:['Air','Air'],vector:['Écart','Vector'],bay:['Soute','Bay'],diagnostic:['Contrôle','Check'],
 link:['Radio','Radio'],level:['Hauteur maintenue','Altitude hold'],sink:['Chute rapide','Sink rate'],
 heat:['Surchauffe','Overheating'],gearLoad:['Pression sur le train','Gear load'],damage:['Avarie','Damage'],
 green:['Pose autorisée','Cleared to land'],gearAlert:['Sortir le train','Gear down'],drift:['Dérive','Drift'],
 crash:['Perte de la navette','Shuttle lost'],fuel:['Carburant bas','Low fuel']
};
export function createOrbitalPanel({view,sim,h,btn,ui,opt,send,keyName,touchDevice}){
 const root=h('aside',{id:'orbital-pilot'});ui.before(root);
 const d=sim.flightDeck.state,fr=()=>opt.lang!=='en',l=(a,b)=>fr()?a:b;
 const label=id=>labels[id]?.[+!fr()];
 let note='',until=0;
 const display={
  label,
  detail:f=>distance(f?.airborne?f.heightM:0,fr())+'   ↕ '+speed(f?.verticalMps??0,fr())+'   '+Math.round(sim.s.main.fuel)+' L',
  cue:r=>label(r.cue)??word(r.cue,fr()),
  help:()=>performance.now()<until?note:'',
  status:(key,r)=>{
   switch(key){
    case 'helm':return word(sim.s.mode,fr());
    case 'go':return sim.s.target?.ok?l('Site prêt','Site ready'):why(sim.s.target?.reason??'target',fr());
    case 'portCue':case 'padCue':return distance(r.nav.distance,fr());
    case 'align':case 'suspension':return r.indicators[key]?l('Actif','On'):l('Coupé','Off');
    case 'warp':return rateLabel(sim.s.rate,fr());
    case 'gear':return Math.round(r.gear*100)+'%';
    case 'height':return d.height===null?'—':distance(Math.max(1,d.height+d.trim*1.92),fr());
    default:return null;
   }
  }
 };
 function tapped(k,arg){
  const q=send(k,arg);
  if(!q.ok){note=why(q.reason,fr());until=performance.now()+3600;}else until=0;
 }
 const cockpit=createFlightConsole({sim,root,h,btn,keyName,opt,send:tapped,touchDevice,orbital:display,
  pickFlight:(x,y)=>view.deck.pick(x,y),t:id=>word(id,fr())});
 return {input(i,keys){
   // LB + Down is a watch handover. Plain Down still moves the CRT cursor.
   if(sim.cabin?.available&&(keys.hit('KeyK')||keys.P(4)&&keys.H(13)))return false;
   return cockpit.input(i,keys);
  },
  update(f){
   const active=cockpit.update(f);
   document.body.classList.toggle('using-orbital-pilot',active);
   return active;
  },
  dispose(){
   document.body.classList.remove('using-orbital-pilot');
   cockpit.dispose();root.remove();
  }
 };
}
