// Poses augment authored body-space rigs after their normal solve. Each draw
// recomputes the chain, so a charge interrupted by a net cannot leave a twist.
import {createEffectBatch,SHAPE} from './effect-batch.mjs';
import {createPracticeModels} from './drill-actors.mjs';
const cap=n=>Math.min(1,Math.max(0,n));
export function setAttackPose(h,e){
 const a=e.casteAction;
 if(e.hp<=0)return;
 if(e.bow)h.head.rotation.x+=(-.24-h.head.rotation.x)*e.bow;
 if(!a)return;
 const k=cap(1-a.left/a.span),wind=a.phase==='windup',active=a.phase==='active',rest=a.phase==='recover';
 if(h.kind==='hugger'){
  h.body.rotation.x+=wind?k*.36:active?-.86+.97*k:0;
  if(active)h.body.position.y=0;
  return;
 }
 if(h.kind!=='xeno')return;
 if(a.move==='charge'){
  const push=wind?k:active?1:cap(.84-k);
  h.head.rotation.x+=.38*push*(1-(e.bow??0));
  h.chest.rotation.x+=.19*push;
  h.jaw.rotation.x+=.24*(wind?k:active?.58:0);
 }
 if(a.move==='release'||a.move==='call'){
  h.head.rotation.x-=.4*(wind?k:1-k);
  h.jaw.rotation.x+=.45*(wind?k:1-k);
 }
 if(a.move==='leap'&&active){
  h.head.rotation.x+=(k-.5)*.49;
  h.chest.rotation.x+=.18;
 }
 if(a.move!=='sweep')return;
 const theta=wind?-.86*Math.sin(k*Math.PI)+2.82*k**4:rest?2.82+(Math.PI*2-2.82)*k:2.82;
 h.chest.rotation.y+=Math.sin(theta)*.46;
 let x=h.hip.position.x,y=h.hip.position.y+.02,z=-.16;
 h.tail.forEach((g,i)=>{
  const part=(i+1)/h.tail.length,angle=theta-.61*part*Math.sin(theta);
  const el=.3-.52*part,l=.135,dx=Math.sin(angle)*Math.cos(el)*l,dy=Math.sin(el)*l,dz=-Math.cos(angle)*Math.cos(el)*l;
  g.position.set(x+dx*.5,y+dy*.5,z+dz*.5);
  g.rotation.set(el,-angle,0,'YXZ');
  x+=dx;y+=dy;z+=dz;
 });
}

export function createCasteView(T,{op,keep}){
 if(!op||op.mission?.archiveIsolated||op.mission?.avp||op.site?.planetary)return null;
 const lab=op.chamber,models=lab?createPracticeModels(T,keep):null;
 const batch=createEffectBatch(T,lab?128:36),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),up=new T.Vector3(0,1,0);
 batch.mesh.name='contact-signals';
 function update(calm){
  const time=op.time;
  batch.begin();
  for(const e of op.enemies){
   if(e.hidden||e.hp<=0)continue;
   const move=e.casteAction;
   if(e.shellMax&&time-e.deflectAt<.15){
    const l=1-(time-e.deflectAt)/.15;
    a.set(e.x+.34*Math.sin(e.yaw),e.mid*1.14-e.y*.14,e.z+.34*Math.cos(e.yaw));
    batch.draw(SHAPE.glow,a,null,.38,0xffcf61,l*(calm?.24:.74));
    batch.draw(SHAPE.flash,a,null,.25,0xfff0a2,l*(calm?.31:.81));
   }
   if(e.anchored||move?.move==='release'&&move.phase==='windup'){
    const left=e.anchored?1:cap(move.left/move.span);
    for(let i=0;i<5;i++){
     const az=i*Math.PI*.4,progress=cap(left*2.7-i*.38);
     if(!progress)continue;
     const x=Math.sin(az),z=Math.cos(az);
     a.set(e.x+x*1.17,e.y+.08,e.z+z*1.17);
     b.set(e.x+x*.27,e.y+1.23,e.z+z*.27).lerp(a,1-progress);
     batch.draw(SHAPE.line,a,b,.059,0xb08f65,.54);
     if(progress<1)batch.draw(SHAPE.vapour,b,null,.32+.33*progress,0xb79a86,.55*progress,i,time,1-progress);
    }
   }
   if(!move||move.phase==='recover')continue;
   const primed=move.phase==='windup',k=cap(1-move.left/move.span);
   if(move.move==='charge'){
    for(const side of [-1,1]){
     const w=side*.31;
     a.set(e.x+move.dz*w,e.y+.08,e.z-move.dx*w);
     batch.draw(SHAPE.vapour,a,null,.3+k*.32,0xc0ad8e,(primed?k*.35:.55)*(calm?.52:1),side,time*.47,k);
    }
   }
   if(!e.spec)continue;
   if(move.start&&move.end){
    a.fromArray(move.start);b.fromArray(move.end);
    if(move.move==='beam'){
     batch.draw(SHAPE.line,a,b,.018,0xff514a,primed?.62:1);
     batch.draw(SHAPE.glow,a,null,.16+k*.18,0xff4234,.92);
    }
    if(!primed&&move.move==='torch'){
     batch.draw(SHAPE.cone,a,b,.76,0xff5e18,calm?.44:.79,k,time*15,time);
     batch.draw(SHAPE.cone,a,b,.29,0xffdd9b,.82,k,time*3,time);
     for(let i=0;i<5;i++){
      const n=(time*2+i*.2)%1;
      c.copy(a).lerp(b,n);
      batch.draw(SHAPE.vapour,c,null,.15+n*.57,0xff6a13,.6*(1-n*.8),i,time+i,n);
     }
    }
    if(!primed&&['repair','arc'].includes(move.move)){
     const col=move.move==='repair'?0x71ffc4:0x9bd5ff;
     batch.draw(SHAPE.line,a,b,.038,col,.86);
     batch.draw(SHAPE.glow,a,null,.3,col,.72);
     batch.draw(SHAPE.glow,b,null,.32,col,.74);
    }
   }
   if(['detonate','stomp','alarm'].includes(move.move)){
    a.set(e.x,e.y+.056,e.z);
    const radius=e.spec.blast??1.8;
    batch.draw(SHAPE.ring,a,up,radius*(.42+.58*k),0xf98b30,.39+.32*k);
   }
  }
  for(const q of lab?.shots??[]){
   const col=q.move==='bomb'?0xff8e32:q.move==='mist'?0x72b5c7:0xbaf74b;
   a.fromArray(q.point);b.fromArray(q.previous);
   batch.draw(SHAPE.glow,a,null,.28,col,.93);
   batch.draw(SHAPE.streak,b,a,.072,col,.87);
   batch.draw(SHAPE.bubbles,a,null,.15,col,.85,0,q.id,time-q.at);
  }
  for(const q of lab?.impacts??[]){
   const life=cap((time-q.at)/.57),col=['spit','mist'].includes(q.move)?0xb0f157:0xff9f50;
   a.set(q.x,q.y+.036,q.z);
   batch.draw(SHAPE.ring,a,up,q.power*(.24+.76*life),col,(1-life)*.85);
   batch.draw(SHAPE.glow,a,null,.62+life*.86,col,(1-life)*(calm?.33:.72));
   batch.draw(SHAPE.vapour,a,null,q.power*(.3+.38*life),col,(1-life)*.72,life,q.x,life);
  }
  batch.end();
 }
 return {root:batch.mesh,update,models,dispose:()=>batch.dispose()};
}
