// The field, the range and the Marine walking outside a vehicle share the
// same simulation. Never infer a secondary stock from the selected model.
export function readArms(op,lang,key){
 const en=lang==='en',p=op.player;
 if(!op.armed||p.vehicle||p.loader||p.tracker||p.welding||p.unarmed||p.holstered)
  return {signature:'',extra:'',charge:null,tool:null};
 const q=op.altFire,t=op.tool;
 const extra=q?key('KeyG')+' · '+q[lang]+(q.count==null?'':q.kind==='spin'?' '+q.count+' %':
  ' '+q.count+(q.kind==='detonate'?'/'+q.capacity:''))+(q.active?'  ◆':''):'';
 const focus=op.weaponFocus,charge=focus==null?null:Math.round(focus*100);
 const feed=op.ammoReading;
 const tool=t?{...t,label:(en?'Hold trigger':'Maintenir le tir')+' · '+t[lang]+(t.cost?'   −'+t.cost:'')}:null;
 const locked=op.assistedTarget!=null;
 return {extra,charge,locked,tool,feed,hint:q?.[en?'hintEn':'hintFr']??'',
  signature:[extra,charge,locked,feed.absent,feed.chamber,t?.kind].join('|')};
}

// Drain once in the caller. The audio and visual layers see identical hits,
// impacts, reload markers and rejected actions in simulation order.
export function shotAudio(audio,op,events,options){
 const a=audio.weapons;
 if(!a?.listen(op,options))return;
 for(const e of events)a.event(e);
 a.update();
}
