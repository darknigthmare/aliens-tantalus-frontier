// V226. Seven fitted plates cover the six medical regions. Their condition
// follows the issued hardware when paint, a lining or a role changes.
import {kitOption,composeLook,readParts,usable} from './marine-kit.mjs';
import {SERVICE_ISSUE,kitSlots,protectionType,issuedItem,equipmentRate} from './issued-kit.mjs';
import {MAX_USCM_CARRY_KG} from '../core/arsenal-1to1.mjs';
const f=Object.freeze,clamp=(n,a,b)=>Math.max(a,Math.min(n,b));
const part=(slot,fr,en,g,points,prices,block)=>f({slot,fr,en,g,points,prices,block:f(block)});
// Grams, contribution to the HUD, full service price in RQ, fractions
// absorbed per hit against claws, bullets, blunt trauma and fictional acid.
const head=part('head','Casque','Helmet',700,16,15,[.42,.48,.46,.22]);
const arm=part('body','Épaule G','Left shoulder',170,8,7,[.33,.27,.25,.13]);
const leg=part('shins','Jambe G','Left leg',230,9,8,[.4,.32,.38,.16]);
export const PLATES=f({
 head,
 front:part('body','Plastron','Breastplate',900,29,25,[.49,.52,.36,.19]),
 back:part('body','Dorsale','Backplate',600,21,19,[.43,.46,.32,.18]),
 left_arm:arm,right_arm:f({...arm,fr:'Épaule D',en:'Right shoulder'}),
 left_leg:leg,right_leg:f({...leg,fr:'Jambe D',en:'Right leg'})
});
const channels=Object.keys(PLATES);
const serials=[...channels,'flight','left_pad','right_pad'];
const standard=channels.reduce((g,k)=>g+PLATES[k].g,0);
const TYPES={
 guard:[1.65,1.18,1.22,1.18,1],shell:[1.28,.97,.92,.95,2.1],light:[.56,.84,.69,.8,.82],
 pads:[.39,.38,.25,1.28,.4],flight:[.74,.61,.41,1.1,.64]
};
export const DAMAGE=f(['claw','ballistic','blunt','acid']);
export const phaseOf=hp=>hp<=0?'broken':hp<45?'damaged':hp<100?'worn':'pristine';
const strength=hp=>hp<=0?0:hp<45?.58:.88+.12*hp/100;
const solid=id=>Number.isFinite(id)&&id>=0&&id<=100;
const isRecord=o=>o&&typeof o==='object'&&!Array.isArray(o);
export function readPlateLedger(raw,legacy=100){
 if(raw===undefined){
  if(!solid(legacy))throw Error('Invalid legacy armor');
  return Object.fromEntries(serials.map(k=>[k,channels.includes(k)?legacy:100]));
 }
 if(!isRecord(raw)||Object.keys(raw).length!==serials.length||serials.some(k=>!Object.hasOwn(raw,k)||!solid(raw[k])))throw Error('Invalid plate ledger');
 return {...raw};
}
export function equipmentParts(parts={}){
 const chosen=readParts(parts),out={...SERVICE_ISSUE};
 for(const slot of kitSlots){
  if(chosen[slot]&&usable(slot,chosen[slot],chosen))out[slot]=chosen[slot];
 }
 if(out.body==='none'&&!chosen.shins)out.shins='none';
 return out;
}
export function equipmentIssue(wardrobe,integrity){
 return {version:1,parts:equipmentParts(wardrobe?.parts),integrity:readPlateLedger(integrity)};
}
function readIssue(raw){
 if(raw?.version!==1||!isRecord(raw.parts)||!isRecord(raw.integrity))throw Error('Invalid field equipment');
 const q=equipmentParts(raw.parts);
 if(Object.keys(q).length!==Object.keys(raw.parts).length||Object.keys(q).some(k=>raw.parts[k]!==q[k]))throw Error('Invalid kit slot');
 return {version:1,parts:q,integrity:readPlateLedger(raw.integrity)};
}
const partId=(channel,kind)=>kind==='flight'?'flight':kind==='pads'?channel.replace('leg','pad'):channel;
function profiles(parts){
 const rows=[];
 let grams=0;
 for(const channel of channels){
  const q=PLATES[channel],slot=q.slot,id=parts[slot],helmet=kitOption(slot,id)?.look.helmet;
  const type=protectionType(slot,id,helmet);
  if(!type||channel.endsWith('_arm')&&(type==='open'||type==='light'))continue;
  const factor=TYPES[type],mass=Math.round(q.g*(factor?.[0]??1));
  const resist=q.block.map((v,i)=>v*(factor?.[i+1]??1));
  const points=q.points*(type==='pads'?.45:type==='flight'?.65:1);
  rows.push({channel,serial:partId(channel,type),slot,id,type,points,mass,resist});
  grams+=mass;
 }
 const gear=[];
 for(const slot of kitSlots){
  const id=parts[slot],opt=issuedItem(slot,id);
  if(!opt)continue;
  gear.push({slot,id,...opt});grams+=opt.g;
 }
 return {rows,gear,grams,delta:(grams-standard)/1000};
}
export function equipmentLoad(state,delta,carry=0){
 const weightKg=Math.max(0,Math.round((state.weightKg+delta)*100)/100);
 const tier=weightKg>MAX_USCM_CARRY_KG?'overloaded':weightKg>22?'combat':'light';
 // Preserve the familiar arsenal thresholds. Even below a threshold
 // heavier inserts and extra pouches still cost a little mobility.
 const factor=clamp((tier==='overloaded'?.72:tier==='combat'?.9:1)-delta*.017,.5,1.045);
 return {weightKg,delta,tier,factor,mobility:clamp(factor+carry,.5,1)};
}
function rowState(q,ledger){
 const hp=ledger[q.serial],scale=strength(hp);
 const price=Math.ceil(PLATES[q.channel].prices*(100-hp)/100);
 return {...q,hp,phase:phaseOf(hp),price,resist:q.resist.map(v=>v*scale)};
}
export function armorScore(parts,ledger){
 const {rows}=profiles(equipmentParts(parts));
 return Math.round(rows.reduce((n,q)=>n+q.points*ledger[q.serial]/100,0)*100)/100;
}
export function armorSummary(issue,state,carry=0){
 const {parts,integrity}=issue,layout=profiles(parts);
 const rows=layout.rows.map(q=>rowState(q,integrity));
 const points=rows.reduce((n,q)=>n+q.points*q.hp/100,0);
 return {...layout,rows,points:Math.round(points*100)/100,parts:{...parts},load:equipmentLoad(state,layout.delta,carry),
  price:rows.reduce((n,q)=>n+q.price,0),limit:Math.round(rows.reduce((n,q)=>n+q.points,0)*100)/100};
}
export function repairQuote(wardrobe,ledger,channel='all'){
 const {rows}=profiles(equipmentParts(wardrobe?.parts));
 const selected=channel==='all'?rows:rows.filter(q=>q.channel===channel);
 if(!selected.length)return {ok:false,reason:'missing'};
 const cost=selected.reduce((sum,q)=>sum+rowState(q,ledger).price,0);
 if(!cost)return {ok:false,reason:'full'};
 return {ok:true,cost,serials:selected.map(q=>q.serial)};
}
// Only surface scuffs can be tended by the ship's daily work shift.
// Cracked and corroded plates need a requisition at the locker.
export function maintainPlates(ledger,repair){
 for(const id of serials)if(phaseOf(ledger[id])==='worn')ledger[id]=Math.min(100,ledger[id]+1+Math.max(0,repair)*.28);
}
export function returnPlates(ledger,receipt){
 if(!receipt)return;
 const {parts,integrity}=readIssue(receipt);
 for(const q of profiles(parts).rows)ledger[q.serial]=Math.min(ledger[q.serial],integrity[q.serial]);
}
export function fieldLook(base,parts,who,protection){
 const issued=protection.parts;
 const look=composeLook(base,{...parts,eyes:'none',lamp:'none',chest:'none',strap:'none',back:'none',thigh:'none',...issued},who);
 look.plating=protection;
 // The rigid mission kit can be worn over an archive outfit. Its EVA
 // status is set by the environment, never by a cosmetic hood.
 look.sealed=false;
 return look;
}
export function createProtection(issue,saved=null,oldScore=null){
 const current=issue?readIssue(issue):null,prev=saved?readIssue(saved):null;
 if(!current&&!prev)return null;
 const {parts,integrity}=prev??current;
 if(current&&prev){
  if(kitSlots.some(k=>parts[k]!==current.parts[k]))throw Error('Kit changed while deployed');
  for(const k of serials)if(integrity[k]>current.integrity[k]+1e-8)throw Error('Unauthorized field repair');
 }
 const {rows,delta}=profiles(parts),byLocation=new Map(rows.map(q=>[q.channel,q]));
 if(!prev&&oldScore!==null){
  if(!solid(oldScore))throw Error('Invalid checkpoint armor');
  const limit=rows.reduce((n,q)=>n+q.points,0);
  for(const q of rows)integrity[q.serial]=Math.min(integrity[q.serial],oldScore*100/Math.max(1,limit));
 }
 const score=()=>Math.round(rows.reduce((n,q)=>n+q.points*integrity[q.serial]/100,0)*100)/100;
 const snapshot=()=>({version:1,parts:{...parts},integrity:{...integrity}});
 const hp=k=>{const q=byLocation.get(k);return q?integrity[q.serial]:null;};
 let last=null;
 return {
  parts:f({...parts}),delta,hp,score,checkpoint:snapshot,
  get last(){return last?{...last}:null;},
  summary:(state,carry)=>armorSummary(snapshot(),state,carry),
  rate:(action,profile)=>equipmentRate(parts,action,profile),
  absorb(amount,zone,damage,{rear=false}={}){
   if(!Number.isFinite(amount)||amount<0||!DAMAGE.includes(damage))throw Error('Invalid armor impact');
   const channel=zone==='torso'?(rear?'back':'front'):zone,q=byLocation.get(channel);
   if(!Object.hasOwn(PLATES,channel))throw Error('Unknown impact location');
   const prior=q?integrity[q.serial]:0,kind=DAMAGE.indexOf(damage);
   const screen=parts.eyes==='goggles'&&zone==='head'&&damage==='acid'?.18:0;
   let absorb=amount*screen;
   if(q&&prior>0){
    const multi=damage==='acid'?(q.type==='shell'?1.1:2.6):damage==='ballistic'?.92:damage==='blunt'?.71:.8;
    const wear=multi*(q.type==='guard'?.76:q.type==='light'?1.27:1);
    // A plate cannot stop more than its remaining life on the last hit.
    absorb+=Math.min(amount-absorb,prior/wear)*q.resist[kind]*strength(prior);
    integrity[q.serial]=Math.max(0,Math.round((prior-amount*wear)*1000)/1000);
   }
   const after=hp(channel);
   last={zone,channel,damage,amount,absorb,after,before:q?prior:null,changed:Boolean(q&&phaseOf(prior)!==phaseOf(after))};
   return {...last};
  }
 };
}
