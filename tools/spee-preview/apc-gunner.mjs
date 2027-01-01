import './apc-gunner.css';
// A linked optical sight. The reticle follows the same measured muzzle frame
// used by the shot, without re-running ballistic or target selection in the UI.
const set=(el,text)=>{if(el.textContent!==text)el.textContent=text;};
const deg=a=>Math.round(a*180/Math.PI)+'°';
export function createGunnerPanel({root,sim,h,btn,opt,send,menu,touchDevice}){
 const {s,turret}=sim;
 const l=(fr,en)=>opt.lang==='en'?en:fr;
 const label=id=>({
  roof:l('Toit','Roof'),nose:l('Nez','Nose'),safe:l('Sûreté','Safe'),reload:l('Charger','Load'),
  hit:l('Impact','Hit'),select:l('Permutation','Switching'),lock:l('Cible','Target'),blind:l('Optique seule','Optics only'),
  empty:l('Vide','Empty'),jam:l('Surchauffe','Overheat'),lost:l('Hors service','Offline'),friendly:l('Tir bloqué · allié','Hold · friendly'),
  fire:l('Feu','Fire'),assist:l('Aide','Assist'),plate:l('Plaque','Plate'),drone:'Drone',view:l('Vue','View')
 })[id]??'';
 const box=(cls,...kids)=>h('div',{cls},...kids);
 const visible=()=>turret.active&&s.camera==='cockpit';
 let firing=false;
 const release=()=>{firing=false;};
 const panel=h('section',{cls:'apc-gunner',hidden:true});root.append(panel);
 const button=(id,fn)=>btn(label(id),fn??(()=>send('turret',id)),{'data-gunner':id});
 const turretName=button('select'),zoom=button('zoom'),assist=button('assist'),safe=button('safe');
 const reload=button('reload',()=>send('reload')),cam=button('view',()=>send('camera')),tab=btn('Tab',menu);
 const fire=h('button',{type:'button','data-gunner':'fire',on:{
  pointerdown:e=>{
   if(e.button)return;
   e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);firing=true;
  },pointerup:release,pointercancel:release,lostpointercapture:release}},label('fire'));
 fire.hidden=!touchDevice;
 const reticle=box('ag-sight',h('i'),h('b')),target=box('ag-track'),angle=h('span'),range=h('b');
 const message=h('output',{'aria-live':'polite'}),rounds=h('strong'),reserve=h('span'),heat=h('i');
 const top=box('ag-row',box('ag-actions',turretName,zoom,assist,safe),box('ag-actions',cam,tab));
 const bottom=box('ag-row',box('ag-ammo',rounds,reserve,box('ag-heat',heat)),box('ag-actions',reload,fire));
 panel.append(top,box('ag-read',angle,range),reticle,target,message,bottom);
 window.addEventListener('blur',release);
 document.addEventListener('visibilitychange',release);
 function update(){
  const show=visible();
  if(panel.hidden===show){panel.hidden=!show;root.classList.toggle('using-turret',show);if(!show)release();}
  if(!show)return false;
  const r=turret.read();
  set(turretName,label(r.station)+' ⇄');
  set(zoom,'×'+r.zoom);set(assist,label('assist'));set(safe,label('safe'));
  set(cam,label('view'));set(fire,label('fire'));
  set(reload,r.reload?r.reload.toFixed(1)+' s':label('reload'));
  set(rounds,String(r.rounds).padStart(2,'0'));
  set(reserve,l('Bandes ','Belts ')+r.belts+'   /   '+l('Tube ','Tube ')+(r.barrel+1));
  assist.setAttribute('aria-pressed',String(r.assist));assist.disabled=!r.online;
  safe.setAttribute('aria-pressed',String(r.safety));
  reload.disabled=r.reload>0||r.belts<=0||r.rounds>=sim.model().charge;
  heat.style.width=r.heat+'%';heat.style.background=r.heat>79?'#fc7657':'#ffc966';
  set(message,label(r.flag));message.hidden=!r.flag;
  message.className=['friendly','lost','empty','jam','blind'].includes(r.flag)?'ag-stop':'';
  set(angle,deg(r.yaw)+' / '+deg(r.aim));
  set(range,(r.kind?label(r.kind)+'   ':'')+(r.range===null?'—':r.range.toFixed(1)+' m'));
  target.hidden=!r.offset||r.flag==='friendly';
  if(!target.hidden){
   const f=.5/Math.tan(r.fov*Math.PI/360);
   target.style.left='calc(50% + '+(r.offset.x*f*100)+'vh)';
   target.style.top=(50+r.offset.y*f*100)+'%';
  }
  reticle.classList.toggle('ag-hold',!r.ready);
  return true;
 }
 function input(i,{hit,H}){
  if(!visible())return false;
  if(firing)i.fire=true;
  const selected=hit('KeyG')||H(14)?'select':hit('KeyI')||hit('Mouse2')||H(6)||H(13)?'zoom':
   hit('KeyN')||H(15)?'assist':hit('KeyJ')||H(12)?'safe':null;
  if(!selected)return false;
  send('turret',selected);return true;
 }
 return {input,update,dispose(){
  window.removeEventListener('blur',release);document.removeEventListener('visibilitychange',release);release();
 }};
}
