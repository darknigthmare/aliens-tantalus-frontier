// V188 families, adapted to the SPEE world in metres. Colours and sizes are
// original visual cues. They never enter collision, visibility or damage calculations.
const look=(muzzle,trail,colour,radius=.11,life=.07)=>Object.freeze({muzzle,trail,colour,radius,life});
export const SIGNATURES=Object.freeze({
 pulse:look('powder','pulse',0xffda86,.131,.054),
 rifle:look('powder','round',0xffb86f,.112,.066),
 heavy:look('powder','round',0xffa15c,.157,.082),
 pistol:look('powder','round',0xffce81,.081,.05),
 revolver:look('powder','round',0xffa25e,.13,.087),
 smg:look('powder','round',0xffbe71,.088,.05),
 burst:look('powder','pulse',0xffd294,.108,.053),
 sniper:look('powder','precision',0xffde9d,.144,.082),
 shotgun:look('powder','pellet',0xffac61,.17,.086),
 flechette:look('powder','dart',0xffd6a5,.094),
 smart:look('powder','smart',0xff9652,.137,.064),
 rotary:look('powder','rotary',0xffab5e,.153,.056),
 sentry:look('powder','smart',0xffad6a,.133,.067),
 rocket:look('powder','rocket',0xff9654,.168,.112),
 launcher:look('powder','shell',0xffcd75,.146,.11),
 gel:look('powder','gel',0xff6d20,.138,.134),
 thrown:look('throw','throw',0xc6d4ad,0,.2),
 mine:look('throw','mine',0xff6241,0,.2),
 flame:look('pilot','fuel',0x69beff,.036,.13),
 torch:look('torch','torch',0x85e2ff,.051,.157),
 laser:look('lens','laser',0xff4333,.073,.118),
 hel:look('lens','laser',0x5deaff,.086,.146),
 plasma:look('lens','plasma',0x56baff,.121,.137),
 zvezda:look('lens','plasma',0x8069ff,.127,.148),
 caster:look('lens','plasma',0x52fff4,.134,.146),
 electric:look('lens','lightning',0x7bbaff,.077,.139),
 directed:look('lens','force',0xaf9aff,.112,.173),
 rail:look('lens','rail',0x75eeff,.101,.136),
 sonic:look('wave','sound',0x8fe6d6,.087,.24),
 net:look('spring','net',0xbbdeff,.068,.16),
 arrow:look('spring','arrow',0xc4d1ca,.04,.123),
 harpoon:look('spring','harpoon',0xd1dfd1,.04,.123),
 nail:look('spring','nail',0xffc694,.035,.108),
 disc:look('throw','disc',0xffe6a3,0,.164),
 acid:look('mist','acid',0xc4eb45,.093,.162),
 chemical:look('mist','foam',0xe8c5ff,.115,.196),
 cryo:look('mist','frost',0x97e9ff,.131,.188),
 melee:look('swing','edge',0xe1dfce,.18,.192),
 stun:look('swing','contact',0x7fbfff,.168,.181),
 shield:look('swing','shield',0x89e2e8,.244,.234)
});

// Base numbers reach all editions. The archive models have no number.
const distinct={
 1:'pulse',2:'pulse',16:'pulse',17:'pulse',19:'pulse',20:'electric',22:'nail',24:'harpoon',
 33:'stun',34:'sonic',38:'nail',147:'flame',166:'hel',168:'zvezda',171:'gel',198:'stun',
 201:'electric',227:'pulse',250:'pulse',258:'sonic',260:'mine',262:'pulse',266:'pulse',
 271:'rail',272:'hel',278:'pulse',281:'pulse',287:'harpoon',290:'mine',293:'mine',297:'net',
 298:'sonic',302:'pulse',306:'laser',307:'launcher',311:'pulse',312:'pulse',313:'pulse',
 314:'pulse',316:'zvezda',318:'directed',323:'hel'
};
export function signatureOf(p){
 if(!p)return null;
 if(p.kind==='stream')return 'flame';
 if(p.kind==='sentry')return distinct[p.base]??'sentry';
 if(p.kind==='torch')return 'torch';
 if(p.kind==='disc'||p.kind==='shield')return p.kind;
 if(p.kind==='melee')return p.mode==='stun'||p.family==='electric'?'stun':'melee';
 if(p.smart)return 'smart';
 if(distinct[p.base])return distinct[p.base];
 if(p.kind==='explosive'){
  if(p.id==='proposed-predator-remote-mines')return 'mine';
  if(p.mode==='grenade')return 'thrown';
  return p.role==='Grenade launcher'||p.feed==='box'?'launcher':'rocket';
 }
 if(p.role==='Net')return 'net';
 if(p.role==='Harpoon')return 'harpoon';
 if(p.kind==='arrow'||p.kind==='rotary'||p.kind==='flechette'||p.kind==='laser')return p.kind;
 if(p.kind==='bolt')return 'nail';
 if(['cryo','chemical','acid','electric'].includes(p.family))return p.family;
 if(p.kind==='plasma'||p.family==='energy')return p.avp?'caster':'plasma';
 if(p.kind==='scatter')return 'shotgun';
 if(p.sniper)return 'sniper';
 if(p.kind==='burst')return 'burst';
 if(p.role==='SMG')return 'smg';
 if(p.role==='Revolver')return 'revolver';
 if(p.role==='Pistol')return 'pistol';
 if(p.heavy)return 'heavy';
 return p.role==='Rifle'?'rifle':null;
}

export const tipColour=(tip,ordinary)=>tip==='projectile-incendiary'?0xff7926:tip==='projectile-shock'?0x71baff:ordinary;
export const BLAST_COLOUR=Object.freeze({blast:0xffa050,incendiary:0xff6717,emp:0x79aaff,shock:0xa7cdff,sonic:0x8fe6d6,flash:0xffeab3,pulse:0xbaa6ff});

// Look up a supporting face at the *accepted* end of the shot, without re-running combat.
// Doors, fences and generic prop bounds get sparks but no floating marks.
export function impactSurface(site,point,normal){
 // Audio reuses the material classification with a plain coordinate array.
 const a=Array.isArray(point)?point:point.toArray(),[x,y,z]=a;
 let gap=.044,axis=-1,side=1,face,material=null;
 for(const box of site.boxes??[]){
  const {min,max}=box;
  if(x<min[0]-gap||x>max[0]+gap||y<min[1]-gap||y>max[1]+gap||z<min[2]-gap||z>max[2]+gap)continue;
  for(let i=0;i<3;i++){
   const dl=Math.abs(min[i]-a[i]),dh=Math.abs(max[i]-a[i]);
   if(Math.min(dl,dh)>=gap)continue;
   gap=Math.min(dl,dh);axis=i;side=dl<dh?-1:1;face=side<0?min[i]:max[i];material=box.mat;
  }
 }
 if(axis<0){
  const floor=site.ground?.(x,z);
  if(Math.abs(y-floor)<.055){
   if(normal){normal.set(0,1,0);point.y=floor+.009;}
   return site.underwater?'water':site.indoor?'metal':'soil';
  }
  return 'loose';
 }
 if(normal){
  normal.set(0,0,0).setComponent(axis,side);
  point.setComponent(axis,face+side*.009);
 }
 if(material==='bound')return 'boundary';
 if(material==='prop'){
  const prop=site.props?.find(q=>Math.abs(q.x-x)<1.45&&Math.abs(q.z-z)<1.45);
  return prop?.kind==='resin'||prop?.kind==='egg'?'resin':prop?.kind==='rock'?'rock':'loose';
 }
 if(material==='fence')return 'loose';
 return material==='stone'||material==='rock'||material==='concrete'?'rock':'metal';
}
