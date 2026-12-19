import { buoyCountPass19, normalizePoolsPass19, NOTES_PASS19, ORDER_PASS19, poolLockPass19,
  replayPoolsPass19, SFX_PASS19, stepPoolsPass19, SWELL_PASS19, tensionPass19 } from './nacre-pools-pass19.js';

export const ART_PASS19 = Object.freeze({
  basins: '/assets/abyss/pass19/basins.png',
  laboratory: '/assets/abyss/pass19/laboratory.png',
  net: '/assets/abyss/pass19/net.png'
});
const ice='#a3f6ed', amber='#ffcf82';
const dayNote = n => NOTES_PASS19.find(note => note.key===ORDER_PASS19[n]);

// The pulley centres and visible tank openings come from the original
// illustration. Water, cable travel and dripping all use the same levels.
function paintPools(canvas,images,run,previous,elapsed,clock) {
  const c=canvas.getContext('2d'), tau=2*Math.PI, time=clock/1000;
  const ready=id=>images[id]?.naturalWidth>0;
  const lab=run.phase==='lab'||run.phase==='file';
  const background=lab?'laboratory':'basins';
  const age=Math.min(1,elapsed/640), blend=age*age*(3-2*age);
  const line=(x,y,u,v,color,width=2)=>{
    c.strokeStyle=color; c.lineWidth=width;
    c.beginPath(); c.moveTo(x,y); c.lineTo(u,v); c.stroke();
  };
  const badge=(x,y,text,width,color=ice)=>{
    c.fillStyle='#041923ed'; c.fillRect(x-width/2,y-20,width,40);
    c.fillStyle=color; c.font='bold 25px monospace';
    c.textAlign='center'; c.textBaseline='middle'; c.fillText(text,x,y+1);
  };
  c.fillStyle='#04222d'; c.fillRect(0,0,960,400);
  if (ready(background)) c.drawImage(images[background],0,0,960,400);
  canvas.dataset.art=Object.keys(ART_PASS19).every(ready)?'ready':'loading';
  canvas.dataset.backdrop=background;
  if (lab) {
    if (time) for (let i=0;i<17;i++) {
      const phase=(time*.68+i*.18)%1;
      c.beginPath(); c.ellipse(185+i*223%619,310+i*61%79,26*phase,6*phase,0,0,tau);
      c.strokeStyle='rgba(198,244,247,'+(.60-.60*phase)+')'; c.lineWidth=1.4; c.stroke();
    }
    for (const [i,n] of NOTES_PASS19.entries()) {
      const seen=ORDER_PASS19.slice(0,run.notes).includes(n.key);
      badge(300+i*180,342,n.key+'   '+(seen?'✓':String(n.day).padStart(2,'0')),118,seen?ice:amber);
    }
    return;
  }
  for (const i of [0,1]) {
    const x=i?688:271, left=i?500:72, right=i?888:460;
    const old=previous?.levels[i]??run.levels[i], height=27*(old+(run.levels[i]-old)*blend);
    const water=366-height;
    if (run.rescued<=i) {
      const travel = r => r?.phase==='net' && r.rescued===i ? r.lift : 0;
      const oldLift=travel(previous), lift=oldLift+(travel(run)-oldLift)*blend;
      const top=235-lift*20.4+(time?Math.sin(time*1.7+i)*2:0);
      line(x,133,x,top+8,'#112122',6); line(x,133,x,top+8,'#dcaa60',2);
      if (ready('net')) c.drawImage(images.net,x-60,top,120,120);
      else badge(x,top+70,'◇',66);
      if (time && lift>=4) for(let n=0;n<10;n++) {
        const drop=top+102+((time*110+n*13)%100);
        const xx=x+Math.sin(9*n)*48;
        if (drop+4<water) line(xx,drop,xx,drop+5,'#91dfe6cf',2);
      }
    }
    if (height>0) {
      const shade=c.createLinearGradient(0,water,0,366);
      shade.addColorStop(0,'#4dbfc190'); shade.addColorStop(.38,'#12738caa'); shade.addColorStop(1,'#021d36bc');
      c.beginPath();
      for(let q=left;q<=right;q+=4) c.lineTo(q,water+Math.sin(.055*q+time*3)*2+Math.cos(q*.085-time*2)*1.5);
      c.strokeStyle='#93f2f3'; c.lineWidth=2.7; c.stroke();
      c.lineTo(right,366); c.lineTo(left,366); c.closePath(); c.fillStyle=shade; c.fill();
      for(let k=0;k<26;k++) {
        const u=left+12+(k*97+time*17)%342, v=water+4+(height-7)*((k*11%27)/27);
        line(u,v,u+7+k%17,v-1,'#87deee75',1.2);
      }
    }
    if (old>run.levels[i]&&age<1&&time) {
      for (let k=0;k<24;k++) {
        const x1=left+15+(k*83)%350, y=water+((k*23+age*180)%Math.max(8,height));
        if(y>362)continue;
        line(x1,y,x1-4,Math.min(366,y+14),'#b1f8f3b8',2);
      }
    }
    for(let j=0;j<=8;j+=2) line(left+6,366-27*j,left+26,366-27*j,'#b2ece7',2);
    badge(left+78,185,'AB'[i]+' '+run.levels[i]+' m',116,run.phase==='net'&&run.rescued===i?amber:ice);
    if (i<run.rescued) badge(x,278,'✓',58);
  }
}

function openPools(options,launch) {
  const { owner, canAct, getSave, commit, refresh, music, restore, sfx, t, lang, make, button }=options;
  const timeline=owner();
  if (!canAct(timeline)||poolLockPass19(getSave(),lang)||document.querySelector('dialog[open]')) return;
  let state=normalizePoolsPass19(getSave().nacrePoolsPass19),run=replayPoolsPass19(state.trace);
  const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches||!!getSave().settings?.reducedMotion;
  const buoy=buoyCountPass19(getSave());
  const modal=make('dialog','','width:min(940px,96vw);max-width:96vw;max-height:96dvh;box-sizing:border-box;overflow:auto;' +
    'overscroll-behavior:contain;border:1px solid #467784;background:#061c23;color:#eaf9f7;line-height:1.45;'+
    'font-size:clamp(14px,1.45vw,16px);border-radius:9px;padding:clamp(9px,1.35vw,17px);box-shadow:0 0 0 100vmax #01090edb');
  modal.dataset.frontPass13='nacre-pools';
  modal.setAttribute('aria-labelledby','nacre-pool-heading');
  const row='display:flex;flex-wrap:wrap;gap:7px;align-items:center';
  const head=make('div','',row+';margin:0 0 9px');
  const brand=make('div','','flex:1;min-width:114px');
  const title=make('strong','','display:block;font-size:clamp(17px,2.1vw,23px);line-height:1.2');
  title.id='nacre-pool-heading';
  brand.append(make('span','NACRE-7   /   1.2','font:600 12px/1.6 monospace;letter-spacing:.12em;color:'+ice),title);
  let prior=null,changed=0,frameId=0,last=0,help=false,done=false,ops=[];
  const control=(label,action,fill=false)=>{
    const b=button(label,action);
    b.style.cssText+=';min-height:44px;touch-action:manipulation;padding:8px 11px;letter-spacing:0;'+
      'font-size:clamp(13px,1.35vw,16px);text-align:center;border-radius:5px;'+
      (fill?'border:1px solid #98eddc;background:#98eddc;color:#052627':'border:1px solid #47727b;background:#10353e;color:#edfffe');
    return b;
  };
  const menu=control(t('Aide','Help'),toggleHelp), close=control(t('Fermer','Close'),()=>modal.close());
  menu.dataset.poolsHelp=''; close.dataset.poolsClose=''; menu.setAttribute('aria-controls','pools-guide');
  head.append(brand,menu,close);
  const canvas=make('canvas','','width:100%;height:auto;display:block;border-radius:5px');
  canvas.width=960; canvas.height=400; canvas.tabIndex=-1; canvas.setAttribute('role','img');
  const hud=make('div','',row+';justify-content:space-between;color:'+ice+';font:600 clamp(13px,1.35vw,16px)/1.45 monospace;padding:9px 0;border-bottom:1px solid #32616b');
  const live=make('div','','margin:9px 0');
  live.setAttribute('aria-live','polite'); live.setAttribute('aria-atomic','true');
  const goal=make('strong','','display:block;color:'+amber+';font-size:clamp(15px,1.5vw,18px)');
  const story=make('p','','margin:4px 0 0'), error=make('div','','color:#ffb496;font-weight:600');
  live.append(goal,story,error);
  const guide=make('section','','padding:0 0 9px;color:#d5eaea'); guide.id='pools-guide';
  const actions=make('div','',row+';align-items:stretch');
  const footer=make('div','',row+';margin-top:10px;justify-content:space-between');
  const undo=control(t('R · Annuler','R · Undo'),()=>act('undo'));
  undo.dataset.poolCommand='undo';
  const hint=make('small','','flex:1;color:#acd0d5;font-size:13px');
  footer.append(hint,undo);
  modal.append(head,canvas,guide,hud,live,actions,footer);
  const cache={};
  const faults={
    tilt:t('L’écart dépasserait 2 m. Pompez le bassin le plus haut.', 'This would exceed 2 m. Pump the higher pen.'),
    cold:t('Le moteur est déjà froid.', 'The motor is already cool.'),
    hot:t('Laissez refroidir le moteur avant de pomper.', 'Cool the motor before pumping again.'),
    bottom:t('Le niveau cible est atteint. Passez à l’autre bassin.', 'Target level reached. Switch to the other pen.'),
    tight:t('Le câble est trop tendu. Réduisez la traction.', 'The cable is too tight. Ease the pull.'),
    slack:t('Le câble se détend. Augmentez la traction.', 'The cable is slack. Increase the pull.'),
    order:t('Une page manque avant celle-ci. Cherchez la date la plus ancienne.', 'A page is missing. Look for the earliest date.'),
    stale:t('La situation a changé. Fermez puis reprenez.', 'Progress changed. Close and resume.'),
    write:t('Écriture impossible. Votre dernière action est annulée.', 'Save failed. Your last action was cancelled.')
  };
  const day=note=>t('Jour ','Day ')+note.day;
  const noteText=note=>day(note)+' · '+note[lang==='en'?'en':'fr'];
  const display=()=>state.still||reduced||help;
  function updateGuide() {
    guide.replaceChildren();
    const prefs=make('div','',row);
    const pref=(key,label,on)=>{
      const b=control(label+' · '+(on?t('Oui','On'):t('Non','Off')),()=>act(key));
      b.dataset.poolCommand=key; b.setAttribute('aria-pressed',String(on));
      if(key==='still'&&reduced) b.disabled=true;
      prefs.append(b);
    };
    pref('quiet',t('Sons Nacre','Nacre cues'),!state.quiet);
    pref('still',t('Animations','Motion'),!state.still&&!reduced);
    guide.append(prefs,make('p',t('1, 2 ou 3 choisissent une action. R annule une manœuvre. H ouvre ou ferme ce guide. Échap revient au jeu puis au commandement.',
      'Use 1, 2 or 3 to choose. R undoes one move. H opens or closes this guide. Escape returns to play, then command.')),
      make('p',t('Alternez A et B. Refroidissez après deux pompages. Au treuil, une vague de +1 demande de relâcher, 0 de maintenir et −1 de tirer. À cinq crans, mettez le pêcheur à l’abri.',
        'Alternate A and B. Cool down after two cycles. At the winch, ease at +1, hold at 0 and pull at −1. At five notches, bring the fisher to safety.')),
      make('p',t('Les sons du phare et des bassins suivent le volume des effets du jeu. Le réglage des animations respecte la réduction des mouvements.',
        'Cues in the lighthouse and pens follow game effects volume. Motion respects reduced motion settings.')));
    if(state.report||run.notes) {
      guide.append(make('strong',t('Carnets de Navarre','Navarre’s logs'),'color:'+amber));
      for(let i=0;i<(state.report?3:run.notes);i++) guide.append(make('p',noteText(dayNote(i))));
    }
    const back=control(t('Reprendre','Resume'),toggleHelp,true); back.dataset.poolsBack='';
    guide.append(back);
  }
  function toggleHelp() {
    help=!help; show(); paint(performance.now());
    (help?guide.querySelector('[data-pools-back]'):menu).focus({preventScroll:true});
  }
  function show() {
    const focused=document.activeElement?.dataset?.poolCommand;
    const { levels,lift,phase,rescued,notes,heat }=run;
    const stage=done?'end':phase;
    Object.assign(modal.dataset,{poolStage:stage,rescued:String(rescued),progress:String(state.revision),motion:display()?'still':'active'});
    menu.textContent=help?t('Retour','Back'):t('Aide','Help');
    menu.setAttribute('aria-expanded',String(help));
    canvas.style.display=help?'none':'block'; guide.hidden=!help;
    for(const el of [hud,live,actions,footer]) el.style.display=help?'none':el===live?'block':'flex';
    ops=[]; hud.replaceChildren(); actions.replaceChildren(); error.textContent='';
    if(help) updateGuide();
    const field=(text,color)=>hud.append(make('span',text,color?'color:'+color:''));
    const action=(op,text,main=false)=>{
      ops.push(op);
      const b=control(ops.length+' · '+text,()=>act(op),main);
      b.dataset.poolCommand=op;
      b.style.cssText+=';flex:1 1 85px;min-width:0;padding:9px 5px';
      actions.append(b);
    };
    field(t('À l’abri ','Safe ')+rescued+'/2');
    if(stage==='pump'){
      title.textContent=t('Les bassins','The pens');
      field('A '+levels[0]+' m   B '+levels[1]+' m');
      field(t('Chauffe ','Heat ')+heat+'/2',heat===2?amber:ice);
      goal.textContent=rescued===2?t('Videz les bassins pour dégager le laboratoire.', 'Drain both pens to reach the lab.')
        :t('Abaissez les deux bassins à 4 m pour atteindre les filets.', 'Lower both pens to 4 m to reach the nets.');
      story.textContent=heat===2?t('La pompe chauffe. Refroidissez le moteur.', 'The pump is hot. Cool the motor.')
        :rescued===2?t('Deux pêcheurs ont été libérés de leurs cocons. Au fond des bassins, des œufs couvrent le corail.', 'Two fishers were freed from their cocoons. Eggs cover the coral below.')
        :t('Navarre — Le treuil a bougé. Quelqu’un nous appelle sous la passerelle.', 'Navarre — The winch moved. Someone is calling from under the catwalk.');
      action('A',t('Pompe A','Pump A')); action('B',t('Pompe B','Pump B')); action('C',t('Refroidir','Cool'),heat===2);
      hint.textContent=t('Chaque pompe retire 2 m. Gardez un écart maximal de 2 m.', 'Each pump removes 2 m. Keep the gap at 2 m or less.');
    } else if(stage==='net') {
      title.textContent=t('Filet ','Net ')+'AB'[rescued];
      const sign=n=>n>0?'+'+n:String(n);
      const value=tensionPass19(run);
      field(t('Treuil ','Winch ')+lift+'/5');
      if(lift<5)field(t('Houle ','Swell ')+sign(value),amber);
      goal.textContent=lift===5?t('Le filet est levé. Mettez le pêcheur à l’abri.', 'The net is up. Bring the fisher to safety.')
        :t('Compensez la houle pour remonter le filet.', 'Counter the swell to lift the net.');
      story.textContent=lift===5?t('On entend trois coups contre le flotteur.', 'Three knocks against the float.')
        :t('Ramenez la tension à 0 à chaque cran. ', 'Keep tension at 0 at every notch. ')+
          (buoy>0&&lift<4?t('Prévision des bouées du phare ','Lighthouse buoy forecast ')+
            SWELL_PASS19[rescued].slice(lift+1,lift+1+buoy).map(sign).join(' · '):'');
      if(lift===5)action('E',t('Secourir','Rescue'),true);
      else {
        action('L',t('Relâcher −1','Ease −1')); action('H',t('Maintenir 0','Hold 0')); action('T',t('Tirer +1','Pull +1'));
      }
      hint.textContent=buoy?t('Relevés du phare ','Lighthouse records ')+buoy+'/3'
        :t('Les bouées récupérées au phare donnent les prochains mouvements.', 'Recorders from the lighthouse forecast upcoming waves.');
    } else if(stage==='lab') {
      title.textContent=t('Le laboratoire','The laboratory');
      field(t('Carnets ','Logs ')+notes+'/3');
      goal.textContent=t('Classez les pages de Navarre de la plus ancienne à la plus récente.', 'Sort Navarre’s pages from earliest to latest.');
      story.textContent=notes?noteText(dayNote(notes-1)):t('Les dossiers ont pris l’eau. Trois pages restent lisibles.', 'The files are soaked. Three pages are still legible.');
      for(const note of NOTES_PASS19) if(!ORDER_PASS19.slice(0,notes).includes(note.key)) action(note.key,note.key+' · '+day(note));
      hint.textContent=t('Ouvrez Aide pour relire les pages classées.', 'Open Help to reread sorted pages.');
    } else {
      title.textContent=t('Retour au quai','Back to the pier');
      field(t('Carnets 3/3','Logs 3/3'));
      const report=state.report;
      goal.textContent=report?report.choice==='logs'?t('Navarre a reçu ses notes.', 'Navarre has her notes.')
        :t('Les bassins de Sous-Récif redémarrent.', 'The Sous-Récif pens are back online.')
        :t('Deux survivants rejoignent la colonie. Quelle priorité donner à la relève ?', 'Two survivors rejoin the colony. What should the next shift do?');
      story.textContent=noteText(dayNote(2));
      if(!report) {
        action('logs',t('Étude · +8 recherche','Study · +8 research'),true);
        action('quay',t('Relance · +5 stabilité','Restart · +5 stability'));
      } else if(!done) action('return',t('Clore la relève','End watch'),true);
      hint.textContent=done?t('Bilan enregistré. Fermez pour retourner au commandement.', 'Saved. Close to return to command.')
        :t('Seul le premier bilan compte, dans les limites du stock.', 'Only the first result counts, up to storage limits.');
    }
    canvas.setAttribute('aria-label',title.textContent+'. '+hud.innerText+'. '+goal.textContent);
    undo.disabled=!state.trace||done; undo.hidden=done;
    if(focused) (modal.querySelector('[data-pool-command="'+focused+'"]') || (help?menu:canvas)).focus({preventScroll:true});
  }
  function paint(now) {
    if (help) return;
    paintPools(canvas,cache,run,prior,display()?1000:now-changed,display()?0:now);
    last=now;
  }
  function animate(now) {
    if(!modal.open||!modal.isConnected)return;
    if(!display()&&!document.hidden&&now-last>37) paint(now);
    frameId=requestAnimationFrame(animate);
  }
  function act(op) {
    const setting=op==='quiet'||op==='still';
    if(!modal.open||(!setting&&(done||help)))return;
    const result=canAct(timeline)?stepPoolsPass19(getSave(),state.revision,op):{ error:'stale' };
    if(!result.patch||!commit(result.patch)) {
      const text=result.patch?faults.write:faults[result.error]||faults.stale;
      if(help)guide.append(make('p',text)); else error.textContent=text;
      if(!state.quiet&&canAct(timeline)) modal.dataset.poolSound=sfx?.(SFX_PASS19.blocked)?SFX_PASS19.blocked:'';
      return;
    }
    state=result.patch.nacrePoolsPass19;
    if(!setting) {
      prior=run; changed=performance.now();
      done=run.phase==='file'&&op!=='undo';
      if(!done)run=replayPoolsPass19(state.trace);
    }
    modal.dataset.poolSound=result.cue&&sfx?.(result.cue)?result.cue:'';
    show(); paint(performance.now());
  }
  modal.addEventListener('keydown',event=>{
    event.stopPropagation();
    if(event.ctrlKey||event.altKey||event.metaKey||event.repeat)return;
    const key=event.key.toLowerCase();
    if(key==='h') { event.preventDefault(); toggleHelp(); return; }
    if(help||done)return;
    const op=key==='r'&&state.trace?'undo':ops[Number(key)-1];
    if(op) { event.preventDefault();act(op); }
  });
  modal.addEventListener('keyup',event=>event.stopPropagation());
  modal.addEventListener('cancel',event=>{ if(help){event.preventDefault();toggleHelp();} });
  modal.addEventListener('close',()=>{
    cancelAnimationFrame(frameId);
    for(const img of Object.values(cache)) img.onload=null;
    modal.remove();
    if(!canAct(timeline))return;
    restore(); refresh(); (document.querySelector('[data-pools-open]')||launch).focus({preventScroll:true});
  },{once:true});
  document.body.append(modal);modal.showModal();show();canvas.focus({preventScroll:true});music('deep');
  for(const [id,path] of Object.entries(ART_PASS19)) {
    const img=cache[id]=new Image();
    img.onload=()=>{ if(modal.open)paint(performance.now()); };
    img.src=path;
  }
  paint(performance.now()); frameId=requestAnimationFrame(animate);
}

export function mountPoolsPass19(options) {
  const {panel,button,make,t,getSave,lang}=options;
  const save=getSave(), s=normalizePoolsPass19(save.nacrePoolsPass19), lock=poolLockPass19(save,lang);
  const label=s.trace?t('Reprendre','Resume'):s.report?t('Rejouer','Replay'):t('Chercher les disparus','Search for the missing');
  const launch=button(t('Sous-Récif · Les bassins · ','Sous-Récif · The pens · ')+label,()=>openPools(options,launch));
  launch.disabled=!!lock; launch.dataset.poolsOpen='';launch.style.cssText+=';width:100%;margin-top:10px';
  panel.append(launch,make('p',lock||(s.report?t('Deux pêcheurs à l’abri. Premier bilan conservé.', 'Two fishers safe. First report retained.')
    :t('Pompez les bassins, remontez les filets et retrouvez les carnets de Navarre.', 'Drain the pens, lift the nets and find Navarre’s logs.')),'color:#b7d4cf'));
}
