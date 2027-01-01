// The same +Z local frame is used by the walker, signs and control points.
// Static pieces share primitive meshes, material instances and a sign atlas.
import {hullToDeck,roomLabel} from '../game/patrol-plans.mjs';
import {controlLabel,statusText} from '../game/patrol-interior-labels.mjs';
import {furnish} from './patrol-furnishings.mjs';
const PI=Math.PI,HALF=PI*.5;
function palette(K,p,index){
 const m=K.metal,bright=p.style==='research'||p.style==='industrial'&&index===0;
 const arc=p.arc,drive=index===p.decks.length-1&&!p.compact;
 const light=(c)=>K.keep(new K.T.MeshBasicMaterial({color:c,toneMapped:false}));
 return {
  edge:m(arc?0x524536:0x435253,.52,.52),dark:m(0x192223,.52,.48),rubber:m(0x20201f,.87,.17),
  panel:m(arc?0x736947:drive?0x615f51:bright?0xc1c5ba:0x737f70,.58,.36),
  hull:m(arc?0x4e4934:drive?0x485152:bright?0xa9aea1:0x515f5b,.69,.38),
  floor:m(arc?0x4a483e:drive?0x29302e:bright?0x687579:0x3f4543,.72,.44),
  warn:m(0xd0a454),strap:m(0x8d815b),crate:m(0x5d6248),red:m(0xb83723),white:m(0xcfd4ca),green:m(0x6a8f4f),
  glass:m(arc?0x29625c:0x263e40,.2,.29,0x04212b,.68),lamp:light(arc?0x7affbb:0x9de7cf),
  cold:light(bright?0xe2fffb:drive?0xffd393:0xe6efdc),amber:light(0xffbb4e),alarm:light(0xff5d3b),
  stripe:m([0x4ba997,0x578ba8,0xc79942,0xc36937][index]),
 };
}
export function batch(K,root,M){
 const {T,unit,tube,keep}=K,items=new Map(),tmp=new T.Object3D();
 function add(g){
  return (m,w,h,d,x,y,z,rx=0,ry=0,rz=0)=>{
   const key=m.uuid+g.uuid;
   if(!items.has(key))items.set(key,{g,m,transforms:[]});
   tmp.position.set(x,y,z);tmp.rotation.set(rx,ry,rz);tmp.scale.set(w,h,d);tmp.updateMatrix();
   items.get(key).transforms.push(tmp.matrix.clone());
  };
 }
 const box=add(unit),cyl=add(tube);
 function tubeAt(m,r,h,x,y,z,rx=0,ry=0,rz=0){cyl(m,r,h,r,x,y,z,rx,ry,rz);}
 function finish(){
  let count=0;
  for(const {g,m,transforms} of items.values()){
   const mesh=keep(new T.InstancedMesh(g,m,transforms.length));mesh.name='structure';
   transforms.forEach((v,i)=>mesh.setMatrixAt(i,v));mesh.computeBoundingSphere();root.add(mesh);count+=transforms.length;
  }
  items.clear();root.userData.pieces=count;
 }
 return {M,box,tube:tubeAt,finish};
}
function signAtlas(K,root,plates){
 if(typeof document==='undefined'||!plates.length)return ()=>{};
 const {T,keep}=K,W=420,H=120,cols=4,rows=Math.ceil(plates.length/cols);
 const canvas=document.createElement('canvas');canvas.width=W*cols;canvas.height=H*rows;
 const pen=canvas.getContext('2d'),faces=[],uv=[],indices=[];
 for(const [j,p] of plates.entries()){
  const x=j%cols,y=Math.floor(j/cols),c=Math.cos(p.ry),s=Math.sin(p.ry);
  for(const [u,v] of [[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]]){
   faces.push(p.x+u*p.w*c,p.y+v*p.h,p.z-u*p.w*s);
   uv.push((x+.5+u*.983)/cols,1-(y+.5-v*.96)/rows);
  }
  const i=j*4;indices.push(i,i+1,i+2,i,i+2,i+3);
 }
 const geo=keep(new T.BufferGeometry());
 geo.setAttribute('position',new T.Float32BufferAttribute(faces,3));
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices);geo.computeBoundingSphere();
 const texture=keep(new T.CanvasTexture(canvas));texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
 const mat=keep(new T.MeshBasicMaterial({map:texture,toneMapped:false})),mesh=new T.Mesh(geo,mat);
 mesh.name='signs';root.add(mesh);
 let prev='';
 return (lang,ship,tgt)=>{
  const lines=plates.map(({read})=>read(lang,ship,tgt));
  const signature=JSON.stringify(lines);if(signature===prev)return;
  prev=signature;
  lines.forEach(([head,sub,tint='#a1ead2',bright=false],j)=>{
   pen.save();pen.translate(j%cols*W,Math.floor(j/cols)*H);
   pen.fillStyle=bright?'#254440':'#172122';pen.fillRect(0,0,W,H);
   pen.fillStyle=tint;pen.fillRect(4,4,8,H-8);pen.fillRect(18,H-8,W-22,3);
   pen.fillStyle=bright?'#ffffff':tint;pen.font='bold 39px monospace';pen.textAlign='left';pen.fillText(head.toUpperCase(),22,54,W-32);
   pen.fillStyle='#efe6cc';pen.font='bold 30px monospace';pen.fillText(sub.toUpperCase(),22,93,W-32);
   pen.restore();
  });
  texture.needsUpdate=true;
 };
}
function floor(K,group,plan,d){
 const M=palette(K,plan,d.index),api=batch(K,group,M),{box:B,tube:C}=api;
 const {x,aft,fore,span,gate,height:h,aisle,compact}=plan,mid=(aft+fore)/2;
 const signs=[],shutters=[],glows=[];
 const mark=(x,y,z,ry,w,h,read)=>signs.push({x,y,z,ry,w,h,read});
 const y0=h-.04,lane=compact?.47:aisle-.29;
 const codes=['#99ecca','#9ad9ff','#ffcd7c','#ffa86f'],color=codes[d.index];
 B(M.floor,x*2,.124,span,0,-.062,mid);
 B(M.hull,x*2,.115,span,0,h+.058,mid);
 const sheets=Math.ceil(span/1.53),step=span/sheets;
 for(let j=0;j<sheets;j++){
  const z=aft+(j+.5)*step;
  B(M.dark,x*1.99,.007,.026,0,.005,z);
  if(!compact&&z<gate){
   B(M.edge,lane*1.9,.012,step*.938,0,.007,z+.5*step);
   for(let i=0;i<8;i++)B(M.dark,lane*1.76,.006,.035,0,.015,z+(.057+i*.12)*step);
  }
  if(j%2===0){
   B(M.dark,.59,.109,1.12,0,h-.06,z);
   for(const a of [-1,1])B(M.cold,.115,.045,.926,.127*a,h-.122,z);
   for(const a of [-1,1])B(M.dark,.34,.184,.078,a*lane,h-.1,z);
  }
 }
 for(const a of [-1,1]){
  C(M.edge,.094,span-.37,lane*a,h-.165,mid,HALF);
  C(a>0?M.warn:M.dark,.052,span-.38,lane*a*.745,h-.124,mid,HALF);
  B(M.stripe,.061,.012,span-.32,a*lane,.031,mid);
  B(M.dark,.045,.017,span-.32,a*(lane-.08),.029,mid);
 }
 for(const wall of d.walls){
  const {w,l,x:cx,z,base,h:height}=wall;
  B(M.hull,w,height,l,cx,base+height*.5,z);
  if(base>0){
   B(M.warn,w,.095,l+.078,cx,base+.051,z);
   for(let n=0;n<6;n++)B(M.dark,.085,.097,l+.081,cx+(n-2.5)*.212,base+.051,z,0,0,-.34);
   for(const a of [-1,1]){
    B(M.edge,.086,.117,1.74,cx+.53*a,.064,z);
    C(M.amber,.023,1.68,cx+.53*a,.134,z,HALF);
    mark(cx,1.43,z+a*.102,a===1?0:PI,1.14,.33,lang=>[roomLabel('vent',lang),lang==='en'?'CRAWL':'RAMPER',codes[2]]);
   }
   continue;
  }
  const dx=w>l?0:.048,dz=w>l?.048:0;
  B(M.dark,w+dx,.18,l+dz,cx,.09,z);
  if(height<1.6)continue;
  B(M.edge,w+dx,.182,l+dz,cx,h-.14,z);
  B(M.stripe,w+dx,.133,l+dz,cx,1.28,z);
  B(M.dark,w+dx,.032,l+dz,cx,1.389,z);
  const stripes=Math.max(1,Math.floor(Math.max(l,w)/1.8));
  for(let j=0;j<stripes;j++){
   const off=(j+.5)/stripes-.5,rx=cx+(w>l?w*off:0),rz=z+(l>w?l*off:0);
   B(M.edge,.174,2.4,.174,rx,1.2,rz);
   B(M.panel,.196,.24,.196,rx,.55,rz);
   if(plan.arc)for(const d of [-1,1])C(M.strap,.102,2.48,rx+d*.21,1.22,rz);
  }
 }
 if(!d.index){
  B(M.dark,x*2,h-1.91,.132,0,(h+1.91)*.5,fore);
  for(const a of [-1,1]){
   B(M.edge,x-.47,.07,.29,a*(x*.5+.16),1.9,fore-.07);
   B(M.dark,.133,1.31,.184,a*Math.min(.92,x*.718),1.316,fore-.04,0,0,a*.181);
   B(M.warn,.134,.122,.189,a*Math.min(.92,x*.718),1.316,fore-.04,0,0,a*.181);
   if(!compact){
    B(M.panel,x-2.24,1.38,.16,a*(x+2.24)*.5,1.3,fore);
    B(M.dark,.21,1.38,.23,a*2.15,1.34,fore);
    B(M.lamp,x-2.54,.043,.245,a*(x+2.36)*.5,1.82,fore-.121);
    for(let i=0;i<5;i++)B(M.edge,x-2.54,.069,.29,a*(x+2.36)*.5,.86+i*.23,fore-.117);
    B(M.edge,.344,.14,5.75,a*(x*.54+.37),h-.075,fore-3.44);
    B(M.cold,.132,.068,4.95,a*(x*.54+.37),h-.165,fore-3.44);
    for(let j=0;j<4;j++){
     B(M.edge,.049,.026,3.68,a*(x-1.32-j*.093),.031,fore-2.55);
    }
    B(M.warn,.058,.032,5.19,a*(x-1.77),.047,fore-3.08);
    mark(a*(x+2.14)*.5,2.273,fore-.14,PI,1.87,.34,lang=>[a===1?(lang==='en'?'PORT':'BÂBORD'):(lang==='en'?'STARBOARD':'TRIBORD'),plan.serial+' // 0'+(a===1?'1':'2'),a===1?'#ff8e72':'#83eacf']);
   }
  }
  mark(0,h-.378,fore-.111,PI,compact?1.13:1.75,compact?.24:.42,lang=>[plan.serial+' // A',roomLabel('bridge',lang),color]);
 }
 for(const r of d.rooms){
  if(!r.side)continue;
  const cx=(r.x0+r.x1)*.5,cz=(r.z0+r.z1)*.5,w=r.x1-r.x0;
  B(M.dark,w*.55,.08,.56,cx,y0,cz);
  for(const a of [-1,1])B(M.cold,w*.46,.055,.086,cx,y0-.065,cz+a*.119);
  for(const a of [-1,1])B(M.stripe,w-.64,.017,.041,cx,.022,cz+a*.93);
  mark(r.side*(x-.122),2.09,cz,-r.side*HALF,1.59,.396,lang=>[r.id+' // '+roomLabel(r.key,lang),plan.serial,color]);
 }
 for(const door of d.doors){
  const {x:cx,z:cz,side,space,room:r}=door;
  const trim=(m,w,ht,l,off,y,dz=0)=>B(m,side?l:w,ht,side?w:l,side?cx+dz:cx+off,y,side?cz+off:cz+dz);
  const top=2.14;
  trim(M.dark,space+.044,h-top,.225,0,(top+h)*.5);
  trim(M.warn,space,.022,.21,0,.022);
  for(const a of [-1,1]){
   trim(M.edge,.154,top,.26,a*space*.5,top*.5);
   trim(M.dark,.178,.58,.294,a*space*.5,1.32);
   trim(M.lamp,.115,.094,.3,a*space*.5,1.43);
  }
  const label=lang=>[r.id+' '+roomLabel(r.key,lang),side?plan.serial+' / '+d.letter:(lang==='en'?'ACCESS':'ACCÈS'),color];
  if(side)mark(cx-side*.136,2.383,cz,-side*HALF,space*.97,.393,label);
  else{
   mark(cx,2.384,cz-.143,PI,space*.95,.395,label);
   mark(cx,2.384,cz+.143,0,space*.95,.395,lang=>[d.letter+' // '+roomLabel('spine',lang),lang==='en'?'LIFT • AFT':'ASCENSEUR • ARRIÈRE',color]);
  }
  const shutter=K.node(group,'door-'+door.id,cx,top,cz);if(side)shutter.rotation.y=HALF;
  const box=(m,w,h,l,x,y)=>K.box(shutter,m,w,h,l,x,y,0);
  box(M.panel,space,top,.09,0,-top*.5);
  for(const a of [-1,1])box(M.edge,.105,top-.24,.119,.342*space*a,-top*.5);
  box(M.dark,space,.23,.118,0,-top+.126);
  box(M.warn,space,.071,.122,0,-top+.176);
  box(M.glass,space*.44,.2,.116,0,-.726);
  box(M.lamp,space*.203,.049,.123,0,-.528);
  shutters.push({shutter,id:door.id});
 }
 for(const f of d.fixtures)if(f.kind!=='desk')furnish(api,f);
 for(const c of d.consoles){
  const ry=c.side?-c.side*HALF:c.back?0:PI;
  const local=(u,v)=>[c.x+u*Math.cos(ry)+v*Math.sin(ry),c.z+v*Math.cos(ry)-u*Math.sin(ry)];
  const face=(m,w,h,l,u,y,v)=>{
   const [px,pz]=local(u,v);B(m,w,h,l,px,y,pz,0,ry);
  };
  if(c.op==='ladder'){
   for(const a of [-1,1])face(M.edge,.052,2.59,.081,a*.349,1.31,.01);
   for(let j=0;j<9;j++)face(j%2?M.warn:M.strap,.711,.051,.081,0,.199+j*.285,.07);
   face(M.dark,.77,.399,.18,0,1.514,.06);
  }else if(c.op==='helm'){
   face(M.dark,.873,.82,.39,0,.411,0);face(M.panel,.871,.143,.4,0,.787,0);
  }else if(c.flush){
   face(M.panel,.687,.314,.17,0,c.layer,0);
  }else{
   face(M.dark,.73,.996,.488,0,.498,0);
   face(M.panel,.852,.12,.642,0,1.016,0);
   face(M.dark,.812,.48,.254,0,1.309,-.041);
   face(M.edge,.846,.053,.272,0,1.539,-.04);
   face(M.rubber,.478,.032,.175,.064,1.09,.192);
   for(let j=0;j<5;j++)face(j%3===0?M.amber:M.lamp,.025,.025,.044,j*.068-.18,1.114,.221);
   for(const a of [-1,1])face(M.edge,.069,.71,.516,a*.267,.444,0);
   face(M.warn,.2,.13,.514,-.06,.527,0);
  }
  const helm=c.op==='helm',ladder=c.op==='ladder',y=c.layer??(helm?.675:ladder?1.515:1.306);
  const [px,pz]=local(0,c.flush?.093:helm?.214:ladder?.169:.096);
  const [bx,bz]=local(0,c.flush?.103:helm?.226:ladder?.174:.097);
  const lamp=K.box(group,M.lamp,c.flush?.46:.615,.032,.019,bx,y+(c.flush?.148:.194),bz,0,ry);
  lamp.name='status-'+c.id;glows.push({lamp,c});
  mark(px,y,pz,ry,c.flush?.61:.718,c.flush?.216:.313,(lang,ship,tgt)=>{
   const r=ship.status(c),bad=r?.shed||r?.pct<65;
   const head=ship.label?.(c,lang)??(c.op==='socket'?statusText(c,r,lang):controlLabel(c,lang));
   const sub=r?.item?r.item.id:r?.pct!==undefined?Math.floor(r.pct)+' %   /   '+c.roomId:c.op==='socket'?'—':c.roomId+'  //  '+plan.serial;
   return [head,sub,bad?'#ff7851':r?.isolated?'#ffcd7c':color,tgt===c.id];
  });
 }
 api.finish();
 const signsUpdate=signAtlas(K,group,signs);
 return {group,shutters,glows,signsUpdate,M};
}

export function createPatrolInteriorView(K,sim,bridge,lang=()=>'fr'){
 const {ship,s}=sim,{plan,state}=ship,{T}=K;
 const frame=K.node(bridge,'patrol-interior',0,0,plan.origin);if(plan.arc)frame.rotation.y=HALF;
 const decks=plan.decks.map(d=>{
  const g=K.node(frame,'deck-'+d.letter,0,d.y,0);g.visible=false;
  return floor(K,g,plan,d);
 });
 const M=decks[0].M,car=K.node(frame,'shaft');car.visible=false;
 const cage=K.node(car,'cage');
 for(const a of [-1,1]){
  K.box(car,M.dark,2.25,.09,2.25,0,1.31+a*1.35,0);
  K.box(car,M.hull,.105,2.69,2.27,a*1.155,1.34,0);
  K.box(car,M.edge,2.25,2.69,.105,0,1.34,a*1.155);
  K.box(car,M.amber,1.78,.08,.105,0,2.053,a*1.09);
  K.box(car,M.cold,.105,.093,1.45,a*.62,2.574,0);
  K.box(car,M.panel,.084,2.64,.12,a*.725,1.3,1.089);
  for(let n=-2;n<10;n++){
   K.box(cage,M.warn,.06,.076,1.92,a*1.063,n*.37,0);
   K.box(cage,M.warn,1.88,.076,.06,0,n*.37,a*1.063);
  }
 }
 const overhead=new T.PointLight(0xd0eaff,4.76,7.2,1.4);frame.add(overhead);
 const beacon=new T.PointLight(0xff6929,0,5.1,1.54);frame.add(beacon);
 let stamp='';
 function update(){
  const r=ship.read(),d=decks[state.deck],name=lang(),slot=r.target?.id;
  const transfer=s.transfer,sas=transfer&&transfer.kind!=='seat'&&s.player.local&&
   (transfer.kind==='board'?transfer.elapsed<transfer.duration*.78:transfer.elapsed>transfer.duration*.22);
  const moving=sas||r.transit&&r.progress>.082&&r.progress<.915;
  const id=[state.deck,slot,name,ship.labelRevision?.(),r.power?.live,r.power?.isolated,r.power?.offline,r.failure?.pct,
   ...Object.values(s.main.systems).map(Math.round)].join('|');
  for(const item of decks)item.group.visible=!moving&&item===d;
  for(const {shutter,id} of d.shutters){
   const open=state.doors[id];shutter.visible=open<.999;shutter.scale.y=1-open;
  }
  car.visible=!!moving;
  const local=sas?hullToDeck(plan,s.player.local):r.local;
  if(moving){
   car.position.set(local.x,local.y-1.61,local.z);
   cage.position.y=(local.y%.37)*-1;
  }
  const pos=local??plan.seats[s.seat?.index??0]??plan.seats[0];
  overhead.position.set(pos.x,(moving?local.y-1.61:r.deck.y)+2.32,pos.z);
  overhead.color.setHex(plan.arc?0x8affcc:moving?0xf3b24e:r.deck.index===3?0xffbe7d:0xc2ebfb);
  const localFault=r.failure&&r.failure.pct<65&&r.failure.station.deck===state.deck;
  beacon.intensity=localFault?3+2*Math.cos(s.time*5):0;
  if(localFault)beacon.position.set(r.failure.station.x,r.deck.y+1.91,r.failure.station.z);
  if(stamp!==id){
   d.signsUpdate(name,ship,slot);stamp=id;
   for(const {lamp,c} of d.glows){
    const value=ship.status(c);
    lamp.material=value?.shed||value?.pct<65?d.M.alarm:value?.isolated?d.M.amber:c.op==='socket'&&!value?.item?d.M.edge:slot===c.id?d.M.cold:d.M.lamp;
   }
  }
 }
 return {frame,decks,car,overhead,update};
}
