import {FIELD_HZ,recordField,replayField} from '../../src/spee/game/field-recorder.mjs';
import {armProfile} from '../../src/spee/core/armory.mjs';
import './combat-review.css';

const stamp=t=>[Math.floor(t/FIELD_HZ/60),Math.floor(t/FIELD_HZ)%60,t%FIELD_HZ]
 .map(n=>String(n).padStart(2,'0')).join(':');
const speeds=[.25,.5,1,2,4];
const controls='review-controls';

// A second scene lets the operator inspect an exercise during a pause. Its
// camera and event bus cannot feed back into the live operation or the slot.
export function createCombatReview({T,G,opt,h,btn,draw,viewFor,release,clearKeys,applyOptions}){
 const tr=(fr,en)=>opt.lang==='en'?en:fr;
 let recorder=null,latest=null,screen=null;
 function begin(opts){
  const enabled=opt.recorder==='field'||opt.recorder==='range'&&!!G.exercise;
  if(!enabled||G.auto)return;
  const op=G.op,stream=recordField(op,opts);
  if(!stream)return;
  recorder={stream,op,base:op.time,profile:structuredClone(G.career.profile),
   wardrobe:structuredClone(opts.wardrobe??G.career.dress)};
 }
 function snapshot(close){
  if(!recorder)return latest;
  const {stream,base,op,profile,wardrobe}=recorder;
  if(close)recorder=null;
  const clip=close?stream.finish():stream.snapshot();
  // Some outside QA operators drive op.step directly. Never advertise
  // a truncated set of inputs as an intact recording of those steps.
  if(!clip.length||!clip.truncated&&Math.abs(op.time-base-clip.length/FIELD_HZ)>.0001)return null;
  const tape={profile,wardrobe,clip};
  if(close&&opt.recorder!=='off')latest=tape;
  return tape;
 }
 function makeScreen(tape){
  const {clip}=tape,run=replayField(clip);
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(opt.fov,innerWidth/innerHeight,.03,900);
  scene.add(camera);
  const track={scene,camera,op:run.op,time:run.op.time,view:viewFor(scene,camera,run.op,tape)};
  const previous={panel:G.panel,focus:document.activeElement};
  // Do not count the button which opened playback as an immediate pause.
  const held=[...(navigator.getGamepads?.()??[])].find(Boolean);
  let speed=2,rolling=true,third=opt.third,target=null,time=0,pad=held?.buttons.map(b=>b.pressed)??[],dirty=true;
  const button=(key,name,fire,extra={})=>h('button',{type:'button','data-review-key':key,on:{click:fire},...extra},name);
  const leave=()=>{
   if(!screen)return;
   track.view.dispose();scene.clear();root.remove();screen=null;
   document.documentElement.classList.remove('reviewing');
   G.panel=previous.panel;clearKeys();
   if(previous.focus?.isConnected)previous.focus.focus({preventScroll:true});
  };
  function jump(at,resume=false){
   target=Math.min(clip.length,Math.max(0,Math.round(at)));
   rolling=resume;time=0;dirty=true;
   if(target<run.tick||run.error!==null){
    track.view.dispose();run.rewind();
    track.op=run.op;track.view=viewFor(scene,camera,run.op,tape);
   }
  }
  function toggle(){
   if(run.verified||run.error!==null){jump(0,true);return;}
   rolling=!rolling;dirty=true;
  }
  function changeRate(){speed=(speed+1)%speeds.length;dirty=true;}
  function changeView(){third=!third;dirty=true;}
  const step=n=>jump((target??run.tick)+n);
  const back=button('back',tr('Retour','Exit'),leave,{'aria-keyshortcuts':'Escape'});
  const play=button('play','',toggle,{cls:'main','aria-keyshortcuts':'Space'});
  const cameraButton=button('camera','',changeView),rate=button('speed','',changeRate);
  const mission=run.op.mission;
  const timeline=h('input',{type:'range',min:0,max:clip.length,value:0,step:1,'aria-label':tr('Position dans la séquence','Playback position'),
   on:{input:e=>jump(Number(e.target.value))}});
  const ticks=h('div',{cls:'review-notches','aria-hidden':'true'},
   clip.cues.map(n=>h('i',{style:'left:'+(100*n/clip.length)+'%'})));
  const counter=h('output',{'data-review-clock':''}),check=h('span',{'data-verify':''});
  const label=h('div',{cls:'review-identity'},h('b',{},'USCM  /  '+tr('RELECTURE','PLAYBACK')),
   h('span',{},mission[opt.lang]??mission.id));
  const stats=h('div',{cls:'review-stats'}),ammo=h('strong',{}),record=h('div',{cls:'review-rounds'},ammo,stats);
  const root=h('section',{role:'dialog','aria-modal':'true','aria-label':tr('Relecture de terrain','Field playback'),
   cls:'combat-review','data-review-playback':''},
   h('header',{},label,record,back),
   h('div',{cls:'review-reticle','aria-hidden':'true'}),
   h('div',{cls:controls},h('div',{cls:'review-numbers'},counter,check),
    h('div',{cls:'review-track'},ticks,timeline),
    h('div',{cls:'review-buttons'},
     play,button('prev','−5 s',()=>step(-FIELD_HZ*5)),button('next','+5 s',()=>step(FIELD_HZ*5)),
     button('frame','+1',()=>step(1),{title:tr('Avancer d’un pas','Advance one tick')}),rate,cameraButton)));
  const refresh=()=>{
   const p=run.op.player,gun=run.op.arsenal;
   play.textContent=run.verified||run.error!==null?tr('Revoir','Replay'):rolling?'Pause':tr('Lire','Play');
   rate.textContent='×'+speeds[speed];
   cameraButton.textContent=third?tr('Externe','External'):tr('Casque','Helmet');
   counter.textContent=stamp(run.tick)+'  /  '+stamp(clip.length);
   stats.textContent=tr('Tirs ','Shots ')+p.shots+'   ·   '+tr('Impacts ','Hits ')+p.hits;
   const armed=run.op.armed&&!p.unarmed;
   const arm=armed&&armProfile(gun.active);
   ammo.textContent=arm?arm.name+(arm.ranged?'  /  '+gun.rounds():''):tr('Mains libres','Unarmed');
   root.classList.toggle('no-cross',third||!armed||!!track.view.opticView?.opacity);
   root.dataset.tick=run.tick;
   root.dataset.status=run.error!==null?'mismatch':target!==null?'seeking':run.verified?'verified':rolling?'play':'pause';
   check.textContent=run.error!==null?tr('Écart au pas ','Mismatch at tick ')+run.error:
    target!==null?tr('Recherche ','Seeking ')+stamp(target):run.verified?
     tr('Relecture vérifiée','Playback verified')+(clip.truncated?tr(' · limite',' · limit'):''):
     clip.truncated?tr('Limite atteinte','Limit reached'):tr('Mémoire locale','Local memory');
   timeline.value=target??run.tick;
   timeline.setAttribute('aria-valuetext',stamp(Number(timeline.value)));
  };
  const key=e=>{
   if(e.code==='Tab'){
    const list=[...root.querySelectorAll('button,input')],i=list.indexOf(document.activeElement);
    list[(i+(e.shiftKey?-1:1)+list.length)%list.length].focus();
   }else if(e.code==='Escape')leave();
   else if(e.code==='Space'){if(!e.repeat)toggle();}
   else if(e.code==='ArrowRight')step(e.shiftKey?FIELD_HZ*5:1);
   else if(e.code==='ArrowLeft')step(e.shiftKey?-FIELD_HZ*5:-1);
   else if(e.code==='Home')jump(0);
   else if(e.code==='End')jump(clip.length);
   else if(e.code==='KeyB'&&!e.repeat)changeView();
   else if(e.code==='KeyV'&&!e.repeat)changeRate();
   else return true;
   e.preventDefault();return true;
  };
  const poll=()=>{
   const gp=[...(navigator.getGamepads?.()??[])].find(Boolean);
   if(!gp){pad=[];return;}
   const now=gp.buttons.map(b=>b.pressed),down=i=>now[i]&&!pad[i];
   if(down(1)||down(9))leave();
   else if(down(0))toggle();
   else if(down(2))changeView();
   else if(down(3))changeRate();
   else if(down(14)||down(15))step(down(14)?-1:1);
   else if(down(4)||down(5))step((down(4)?-5:5)*FIELD_HZ);
   pad=now;
  };
  function frame(dt){
   poll();if(!screen)return;
   const width=innerWidth,height=innerHeight;
   if(camera.aspect!==width/height){camera.aspect=width/height;camera.updateProjectionMatrix();dirty=true;}
   const start=run.tick;
   if(target!==null){
    // Split a long rewind across paints. Skip transient emitters and sound
    // while scrubbing. Recreate the view at the destination, once.
    const until=performance.now()+7;
    do{run.seek(target,12);}while(run.tick<target&&run.error===null&&performance.now()<until);
    if(run.tick===target||run.error!==null){
     if(Math.abs(run.tick-start)>1||track.time+1/FIELD_HZ+.0001<run.op.time){
      track.view.dispose();track.view=viewFor(scene,camera,run.op,tape);
     }
     target=null;
    }
    dirty=true;
   }else if(rolling&&!document.hidden){
    time+=Math.max(0,Math.min(dt,.1))*FIELD_HZ*speeds[speed];
    const count=Math.floor(time);
    time-=count;
    run.advance(count,events=>{for(const e of events)track.view.event(e);});
   }
   if(run.verified||run.error!==null)rolling=false;
   if(dirty||start!==run.tick){
    const op=run.op;
    if(target===null){
     const dt=Math.max(.001,Math.min(.1,op.time-track.time));track.time=op.time;
     track.view.update(dt,{aim:run.aim,third,goreOn:opt.gore,calmOn:opt.calm,
      shakeOn:opt.shake&&rolling,fov:opt.fov,time:op.time,marker:null});
    }
    refresh();dirty=false;
   }
   draw(track);
  }
  release();clearKeys();G.panel='review';document.documentElement.classList.add('reviewing');
  document.body.append(root);refresh();play.focus({preventScroll:true});
  return {frame,key,leave,run,track,redraw(){dirty=true;}};
 }
 function open(){
  if(screen||G.fadeBusy)return;
  const source=snapshot(false);
  if(source)screen=makeScreen(source);
 }
 const ready=()=>!!(recorder?recorder.stream.length&&(recorder.stream.full||
  Math.abs(recorder.op.time-recorder.base-recorder.stream.length/FIELD_HZ)<.0001):latest);
 return {
  begin,finish:()=>snapshot(true),get stream(){return recorder?.stream??null;},
  get active(){return !!screen;},get screen(){return screen;},
  button:()=>ready()?btn(tr('Revoir la sortie','Review sortie'),open,{'data-open-review':''}):null,
  open,leave:()=>screen?.leave(),key:e=>screen?.key(e),frame:t=>screen?.frame(t),
  setting:()=>h('label',{cls:'field'},h('span',{},tr('Enregistrer les prochaines sorties','Record future sorties')),
   h('select',{'data-recorder':'',on:{change:e=>{opt.recorder=e.target.value;if(opt.recorder==='off')latest=null;applyOptions();}}},
    [['off',tr('Désactivé','Off')],['range','C-02'],['field',tr('C-02 et missions','C-02 and missions')]]
     .map(([value,label])=>h('option',{value,selected:opt.recorder===value},label))))
 };
}
