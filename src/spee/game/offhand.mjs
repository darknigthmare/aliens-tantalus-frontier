// A tracker contact belongs to the field. Its casing and the gun in the
// Marine's hands trade places only below the belt line. The selected weapon
// and its ammunition are independent of this short-lived gesture.
export const TRACKER='m314_motion_tracker',WELDER='uscm_hand_welder';
export const GRIP_CHANGE=.47;
// A single, light sidearm can stay in the strong hand. A pair of
// wrist pistols occupies both, and revolvers are heavier in the ledger.
export const trackerSidearm=p=>p?.role==='Pistol'&&p.ranged&&p.base!==205&&p.weightKg<=1.2;
const smooth=k=>k*k*(3-2*k);
const unit=k=>Math.min(1,Math.max(0,k));
export function stowAmount(pose){
 if(!pose)return 0;
 const t=unit(pose.progress);
 if(pose.action==='switch')return pose.swapped?1-smooth(unit((t-GRIP_CHANGE)/(1-GRIP_CHANGE))):smooth(unit(t/GRIP_CHANGE));
 if(pose.action==='holster')return pose.fromBelt?1-smooth(t):smooth(t);
 return pose.action==='stowed'?1:0;
}
export function createOffhand(emit){
 let item=null,level=0,empty=0,wasUp=false,side=false;
 function reset(){level=0;item=null;empty=0;wasUp=false;side=false;}
 function step(dt,player,blocked,canRetain=false){
  if(blocked){
   // Once the hands are committed to a patient, rung or seat there is
   // no held item. On leaving it, the previous grip rises from rest.
   reset();empty=1;return;
  }
  empty=Math.max(0,empty-dt/.28);
  const desired=player.tracker?TRACKER:player.welding?WELDER:null;
  if(!item&&desired){item=desired;side=desired===TRACKER&&canRetain;}
  if(!item)return;
  const up=item===desired,seconds=item===TRACKER?(up?.46:.337):up?.338:.284;
  level=unit(level+(up?dt:-dt)/seconds);
  if(wasUp!==(level>=GRIP_CHANGE)){
   wasUp=!wasUp;emit('handle',{action:wasUp?'raise':'lower',weapon:item});
  }
  if(!level){item=null;side=false;}
 }
 function view(active,player,action){
  if(side&&active)return {id:active,aux:TRACKER,tool:false,down:smooth(empty),stow:stowAmount(action),
   reach:smooth(level),ready:level>=1&&player.tracker};
  const tool=level>=GRIP_CHANGE;
  const free=player.holstered&&!(action?.action==='holster'&&action.fromBelt);
  const down=tool?1-smooth((level-GRIP_CHANGE)/(1-GRIP_CHANGE)):smooth(level/GRIP_CHANGE);
  return {id:tool?item:free?null:active,tool,down:Math.max(down,smooth(empty)),
   stow:Math.max(down,smooth(empty),tool?0:stowAmount(action)),ready:!item&&!empty};
 }
 return {get paired(){return side;},get occupied(){return !!item;},get drawing(){return level>0&&level<1;},view,step,reset};
}
