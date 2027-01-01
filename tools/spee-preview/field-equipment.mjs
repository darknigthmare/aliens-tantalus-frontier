// Controls and readouts use the operation's accepted equipment state.
import {armProfile} from '../../src/spee/core/armory.mjs';
const sentryName=q=>armProfile(q.issue)?.name??'UA-571-C';
export function createFieldEquipment({sightOverlay=null,G,h,btn,sheet,hide,keyName,L,put,project,checkpoint=()=>{}}){
 let pending=null;
 const queue=(op,action)=>{pending={op,action};hide();};
 const stateName=q=>({hold:'standby',searching:'ready',friendly:'iff',servicing:({reload:'reloading',recover:'recovering',orient:'orienting'})[q.task?.kind]??'standby'})[q.state]??q.state;
 function commandPost(){
  const op=G.op,c=G.mode==='field'?op?.sentryCommandContext():null;
  if(!c?.available||G.panel)return;
  const draw=()=>{
   const current=G.mode==='field'&&G.op===op?op.sentryCommandContext():null;
   const rows=current?.available?current.units.map(q=>h('div',{cls:'item','data-sentry-unit':q.id},
    h('b',{},q.id),h('p',{},`${q.rounds} / ${q.capacity} · ${L('ua_'+stateName(q))}`),
    h('small',{},`${L('ua_sector')} ${((q.yaw*180/Math.PI)%360+360)%360|0}° ± ${Math.round(q.halfArc*180/Math.PI)}°`),
    h('div',{cls:'row'},['enable','standby'].map(command=>btn(L(command==='enable'?'ua_enable':'ua_disable'),()=>{
     if(G.mode!=='field'||G.op!==op)return;
     const result=op.commandSentry(q.id,command);if(result.ok&&result.changed)checkpoint(op);draw();
    },{disabled:command==='enable'?q.enabled:!q.enabled})))
   )):h('p',{},L('ua_command_lost'));
   sheet(L('ua_command'),[h('p',{},L('ua_command_hint')),h('div',{cls:'list'},rows),current?.available&&!current.units.length?h('p',{},L('ua_no_units')):null],[],660,hide);
  };
  draw();
 }
 function open(){
  const op=G.op,q=op?.sentryNear;
  if(G.mode!=='field'||!q||G.panel)return;
  sheet(sentryName(q),[
   h('p',{},`${q.rounds} / ${q.capacity??500} · ${L(q.enabled?'ua_ready':'ua_standby')}`),
   h('p',{},L('ua_sectorHint')),
   h('div',{cls:'list'},
    btn(L(q.enabled?'ua_disable':'ua_enable'),()=>queue(op,'toggle')),
    btn(L('ua_orient'),()=>queue(op,'orient')),
    btn(`${L('ua_reload')} (${q.reserve??0})`,()=>queue(op,'reload'),{disabled:q.rounds>=(q.capacity??500)||!(q.reserve>0)}),
    btn(L('ua_recover'),()=>queue(op,'recover')))
  ],[],460,hide);
 }
 return {
  input(i,hit){
   if(G.mode!=='field'){pending=null;return;}
   i.smartgunMode=Boolean(i.smartgunMode||hit('KeyJ'));
   if(pending){if(pending.op===G.op)i.sentryAction=pending.action;pending=null;}
   const command=G.op.sentryCommandContext?.();
   if(command?.available){
    if(i.usePressed||i.turret){i.fire=false;i.grenade=false;i.reload=false;const op=G.op;queueMicrotask(()=>{if(G.op===op&&G.mode==='field')commandPost();});}
    i.use=false;i.usePressed=false;i.turret=false;
   }
   if(G.op.sentryNear){
    if(hit('KeyO'))i.sentryAction='orient';
    if(hit('KeyK'))i.sentryAction='recover';
    if(hit('KeyY'))i.sentryAction='toggle';
    if(i.reload){i.sentryAction='reload';i.reload=false;}
    if(i.turret){i.turret=false;queueMicrotask(open);}
   }
   if(i.sentryAction){i.fire=false;i.use=false;i.usePressed=false;}
  },
  update(){
   const op=G.mode==='field'?G.op:null,s=op?.smartgun,q=op?.sentryNear,command=op?.sentryCommandContext?.();
   const visible=s&&op.armed&&op.hms!==false&&s.phase!=='unavailable'&&!op.player.holstered&&!op.player.vehicle&&!op.player.loader&&!op.player.tracker&&!op.player.welding;
   const sg=document.getElementById('smartgun'),lock=document.getElementById('smartgun-lock'),sentry=document.getElementById('sentry');
   sightOverlay?.update(op,s,visible,project);
   sg.hidden=!visible;sentry.hidden=!q&&!command?.available;lock.hidden=true;
   const modeButton=document.querySelector('[data-control="KeyJ"]'),sentryButton=document.querySelector('[data-control="KeyT"]');
   if(modeButton)modeButton.hidden=!visible;
   const armButton=document.querySelector('[data-control="AltLeft"]');
   if(armButton){
    const mount=op?.smartMount;
    armButton.hidden=!mount||op.player.vehicle||op.player.loader||op.player.holstered||op.player.tracker||op.player.welding;
    if(mount){
     const label=L(mount.tight?'sg_push':'sg_pull');
     if(armButton.textContent!==label)armButton.textContent=label;
    }
   }
   if(sentryButton)sentryButton.hidden=!op?.armed||(!q&&!command?.available&&!op?.player.turrets)||op.player.vehicle||op.player.loader;
   if(visible){
    sg.dataset.phase=s.phase;
    put('smartgun',[s.weapon,s.rounds,s.reserve,s.mode,s.phase,s.mount?.state,s.integrity,s.contacts?.length,Math.round((s.progress??0)*20),L('sg_switch')].join(),()=>[
     h('b',{},`${s.weapon&&s.weapon!=='m56_smartgun'?armProfile(s.weapon)?.name:'M56'} · ${s.rounds??'—'} / ${s.reserve??'—'} · ${L(s.mode==='manual'?'sg_manual':'sg_auto')}`),
     h('div',{},L('sg_'+s.phase)),h('div',{},'HMS '+s.integrity+' % · '+(s.contacts?.length??0)+' '+L('sg_contacts')) ,
     s.phase==='acquiring'?h('progress',{value:s.progress??0,max:1,'aria-label':L('sg_acquiring')}):null,
     h('small',{},`${keyName('KeyJ')} / L3 + Y (△) · ${L('sg_switch')}`)
    ]);
    if(s.target&&['acquiring','locked'].includes(s.phase)){
     const at=project(s.target);
     if(at.z>-1&&at.z<1&&Math.abs(at.x)<1&&Math.abs(at.y)<1){
      lock.hidden=false;lock.dataset.phase=s.phase;lock.style.left=`${(at.x*.5+.5)*100}%`;lock.style.top=`${(-at.y*.5+.5)*100}%`;
     }
    }
   }
   if(command?.available){
    put('sentry',['command',command.id,command.units.length,L('ua_command')].join(),()=>[
     h('b',{},L('ua_command')),h('div',{},`${command.units.length} · ${L('ua_units')}`),h('small',{},`${keyName('KeyE')} / ${keyName('KeyT')} · ${L('ua_manage')}`)
    ]);
   }else if(q){
    const state=stateName(q);
    put('sentry',[q.id,q.rounds,state,q.task?.kind,Math.round((q.task?.progress??0)*20),L('sg_switch')].join(),()=>[
     h('b',{},`${sentryName(q)} · ${q.rounds} / ${q.capacity??500}`),h('div',{},L('ua_'+state)),
     q.task?h('progress',{value:q.task.progress??0,max:1,'aria-label':L('ua_'+q.task.kind)}):null,
     h('small',{},`${keyName('KeyT')} · ${L('ua_manage')} / ${keyName('KeyR')} · ${L('kReload')}`)
    ]);
   }
  }
 };
}
