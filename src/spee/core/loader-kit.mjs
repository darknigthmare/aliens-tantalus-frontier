// The three chassis keys are from the game's V188 register. All fittings,
// colours other than issue yellow and their statistics are SPEE gameplay designs.
const f=Object.freeze;
export const LOADER_BASES=f([7,8,36]);
export const LOADER_SOCKETS=f(['sensor','light','pump','guard','tool']);
const all=LOADER_BASES;
export const LOADER_PARTS=f([
 ['echo','sensor',24,all,'Échomètre de quai','Dock ranging unit','Mesure le décalage entre les prises et les pinces.','Measures the gap between each claw and cargo lug.'],
 ['sentry-eye','sensor',38,all,'Veille circulaire','Perimeter watch','Signale les drones actifs et les menaces dans le dos.','Tracks active drones, including threats behind you.'],
 ['flood','light',18,all,'Rampe de chantier','Flood bar','Éclaire largement le sol sous les pinces.','Lights a wide area under the claws.'],
 ['spot','light',29,all,'Spots orientables','Tracking spots','Deux faisceaux suivent les outils.','Two beams follow the tools.'],
 ['torque','pump',45,all,'Vérins de force','High-torque rams','Plus de charge utile et de poussée. Levée plus lente.','Higher lift and shoving force. Slower hoist.'],
 ['recirc','pump',35,[7,8],'Retour rapide','Fast return','Accélère les reprises et l’ouverture des mors.','Shortens recovery and jaw opening time.'],
 ['mesh','guard',28,all,'Grille frontale','Front screen','Réduit les dégâts des drones sur les capteurs.','Reduces drone damage to sensors.'],
 ['apron','guard',40,all,'Carters renforcés','Arm guards','Protège les deux bras. Masse accrue en déplacement.','Protects both arms. Adds weight when moving.'],
 ['jet','tool',62,all,'Lance thermique','Flame unit','Jet fictif à courte portée. Cartouche autonome.','Short fictional flame jet. Separate cartridge.'],
 ['ram','tool',50,[8,36],'Bélier de soute','Cargo ram','Accroît la poussée et étourdit les drones.','Adds knockback and stuns drones.']
].map(([id,socket,cost,bases,fr,en,tipFr,tipEn])=>f({id,socket,cost,bases:f(bases),fr,en,tipFr,tipEn})));
export const LOADER_PAINTS=f([
 ['issue',0,0xc4931f,0x413526,'Jaune de service','Service yellow'],
 ['port',16,0xe06e2c,0x303f47,'Orange des docks','Dock orange'],
 ['silo',21,0x839b78,0x192a26,'Vert des silos','Silo green'],
 ['polar',26,0xdedacc,0x224b68,'Ivoire polaire','Polar ivory']
].map(([id,cost,body,trim,fr,en])=>f({id,cost,body,trim,fr,en})));
const parts=new Map(LOADER_PARTS.map(p=>[p.id,p])),paint=new Map(LOADER_PAINTS.map(p=>[p.id,p]));
export const loaderPart=id=>parts.get(id);
export const loaderPaint=id=>paint.get(id);
const ensure=(test)=>{if(!test)throw Error('Invalid loader kit');};
export function loaderFit(base=7,fit={}){
 ensure(all.includes(base)&&fit&&typeof fit==='object'&&!Array.isArray(fit)&&Object.keys(fit).every(k=>k==='paint'||LOADER_SOCKETS.includes(k)));
 const result={paint:fit.paint??'issue'};ensure(paint.has(result.paint));
 for(const k of LOADER_SOCKETS){
  if(fit[k]==null)continue;
  const p=parts.get(fit[k]);ensure(p?.socket===k&&p.bases.includes(base));result[k]=p.id;
 }
 return f(result);
}
export function loaderStats(base,fit){
 const m=loaderFit(base,fit),heavy=m.pump==='torque',fast=m.pump==='recirc';
 return f({
  // kgs are game weights. The paired limit allows a little more than two independent picks.
  capacity:(base===7?900:base===8?990:1180)*(heavy?1.38:1),
  torque:heavy?1.45:1,hoist:heavy?.81:fast?1.12:1,return:fast?1.32:1,
  impact:(base===8?1.17:base===36?1.23:1)*(m.tool==='ram'?1.22:1),
  stun:m.tool==='ram'?1.45:.72,resist:m.guard==='apron'?.45:1,cover:m.guard==='mesh'?.42:1,
  pace:m.guard==='apron'?.88:1,flame:m.tool==='jet',proximity:m.sensor==='echo',radar:m.sensor==='sentry-eye',
  light:m.light??null
 });
}
export function createLoaderBench(raw=null,{pay=()=>false,blocked=()=>false,trial=false}={}){
 ensure(raw===null||raw?.version===1&&Array.isArray(raw.owned)&&raw.slots&&typeof raw.slots==='object');
 const owned=new Set(raw?.owned??['issue']);ensure(owned.has('issue'));
 for(const id of owned)ensure(parts.has(id)||paint.has(id));
 const slots=Object.fromEntries(all.map(base=>[base,loaderFit(base,raw?.slots[base])]));
 const has=id=>trial||owned.has(id);
 for(const set of Object.values(slots))ensure(Object.values(set).every(has));
 const fail=reason=>({ok:false,reason});
 return {
  has,read(base){ensure(all.includes(base));return slots[base];},
  fit(base,socket,id=null){
   if(blocked())return fail('busy');
   if(!all.includes(base)||socket!=='paint'&&!LOADER_SOCKETS.includes(socket))return fail('socket');
   const part=socket==='paint'?paint.get(id??'issue'):parts.get(id);
   if(socket==='paint'?!part:id!==null&&(part?.socket!==socket||!part.bases.includes(base)))return fail('clash');
   const cost=part&&!has(part.id)?part.cost:0;
   if(cost&&!pay(cost))return fail('funds');
   if(part)owned.add(part.id);
   slots[base]=loaderFit(base,{...slots[base],[socket]:id});
   return {ok:true,cost};
  },
  checkpoint:()=>({version:1,owned:[...owned],slots:structuredClone(slots)})
 };
}
