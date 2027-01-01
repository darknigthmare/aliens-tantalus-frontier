// A work order runs at a real console. Its inputs and rewards belong to
// the colony being visited. No secondary inventory, currency or timer.
import {produce,createEconomy} from '../core/economy.mjs';
import {getStructureProfile} from '../core/citybuilder-catalog.mjs';
import {FACILITIES} from './facility-catalog.mjs';
import {TERRA_MAX} from './settlement.mjs';
const pairs=Object.entries;
export function shiftEffects(structures,shifts,budget){
 const totals={energy:0,oxygen:0,water:0,network:0,thermal:0,housing:0,food:0,defense:0,care:0,income:0};
 for(const b of structures){
  if(!b.enabled||shifts[b.instanceId]!==b.profileId)continue;
  for(const [k,n] of pairs(FACILITIES[b.profileId].bonus))totals[k]+=n;
 }
 for(const k of ['energy','oxygen','water','network','thermal','housing'])budget[k]+=totals[k];
 budget.breathable=budget.oxygen>=0;budget.powered=budget.energy>=0;
 budget.viable=budget.breathable&&budget.powered&&budget.water>=0;
 return totals;
}
export function facilityFacts(c,id,v=c.cityView()){
 const b=v?.grid.structures.find(q=>q.instanceId===id),spec=b&&FACILITIES[b.profileId];
 const profile=b&&getStructureProfile(b.profileId);
 let target=null,price=0;
 const reply=why=>({state:why??'available',can:!why,why:why??null,building:b,spec,profile,target,price});
 if(!b||!spec)return reply('missing');
 const y=v.yard;
 if(!b.done)return reply('building');
 if(v.damaged.includes(id))return reply('damage');
 if(y.off.includes(id))return reply('off');
 if(y.lone[id])return reply(y.lone[id]);
 if(!b.enabled)return reply('off');
 if(y.shifts[id]===b.profileId)return reply('worked');
 if(!v.budget.powered&&!spec.emergency&&profile.flows.energy<0)return reply('power');
 if(spec.water&&v.budget.water<0)return reply('water');
 if(spec.council){
  price=spec.council==='fair_shares'?60:0;
  if(!c.colonyLife().canMeet)return reply('met');
  if(price>v.grid.civilCredits)return reply('funds');
 }
 if(spec.ride){
  const pool=c.motorPool();target=pool.pick;
  price=pool.units[target][spec.ride==='fuel'?'fill':'fix'];
  if(!price)return reply('full');
  if(c.state.wallet.req<price)return reply('req');
 }
 if(spec.helper){
  target=y.helpers.filter(q=>q.kind===spec.helper&&q.wear>=5).sort((a,b)=>b.wear-a.wear)[0]?.id;
  if(!target)return reply('helper');
 }
 if(spec.unload){
  const {location,cargo}=c.state;
  if(location!=='OR-41')return reply('far');
  const goods=[['alloy','metal'],['ore','ore'],['food','food']].filter(([g])=>cargo[g]>0);
  if(!goods.length)return reply('hold');
  if(goods.every(([,k])=>y.stock[k]>=y.space))return reply('space');
 }
 if(spec.mend){
  target=v.damaged.find(k=>v.progress[k]>=1);
  if(!target)return reply('sound');
 }
 if(spec.tend){
  const {injured,day}=c.state;
  target=pairs(injured).filter(([id,time])=>time>day&&c.care.tended[id]!==Math.floor(day)).sort((a,b)=>b[1]-a[1])[0]?.[0];
  if(!target)return reply('patient');
 }
 if(spec.morale&&v.morale>=100&&!pairs(spec.bonus).length)return reply('full');
 if(pairs(spec.inputs).some(([k,n])=>n>y.stock[k]))return reply('stock');
 if(pairs(spec.outputs).some(([k,n])=>y.stock[k]+n>y.space))return reply('space');
 return reply();
}
export function workFacility(c,city,id){
 const q=facilityFacts(c,id);
 if(!q.can)return {ok:false,reason:q.why};
 const {spec:s,target,building:b}=q,y=c.yard.state;
 let r={ok:true};
 // Calculate the complete stock transition before touching the ledger.
 // Existing operations that consume supplies already settle their own bill.
 const manual=s.helper||s.mend||s.unload;
 const next=manual?null:produce(createEconomy(y.stock),s).stocks;
 if(s.council)r=c.council(s.council);
 else if(s.ride)r=c.serviceRide(s.ride);
 else if(s.helper)r=c.yard.service(target);
 else if(s.mend)r=c.yard.mend(target);
 else if(s.unload)r=c.yard.unload();
 else if(s.tend)c.tend(target);
 if(!r.ok)return r;
 if(next)y.stock=next;
 if(s.morale)city.morale=Math.min(100,city.morale+s.morale);
 if(s.terra)y.terra=Math.min(TERRA_MAX,Math.round((y.terra+s.terra)*100)/100);
 y.shifts[id]=b.profileId;
 return {...r,price:q.price,target};
}
