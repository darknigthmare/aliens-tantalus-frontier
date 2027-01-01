// Optional hive-only extension to field checkpoint v1. Missing means the
// historical checkpoint path; no unrecorded past host state is invented.
const EGG=['id','x','y','z','seed','state','left','hp','loose','diedAt'];
const COCOON=['id','x','y','z','yaw','state','infected','left','look','near'];
const RESCUED=['id','x','y','z','yaw','hp','follow','moving','look','safe','rescued','infected','left','well','wellT'];
const BROOD=['id','kind','x','y','z','yaw','hp','max','awake','cool','think','moving','attack','hidden','vent','stalker','ai','tag','goal','cloak','fled','visible','climb','mid','grow','grown','gone','hiveOrigin'];
const ROYAL=BROOD.filter(k=>k!=='hiveOrigin');
const pick=(q,keys)=>Object.fromEntries(keys.filter(k=>q[k]!==undefined).map(k=>[k,structuredClone(q[k])]));
const finite=(q,keys)=>keys.every(k=>Number.isFinite(q[k]));
const plain=q=>q&&typeof q==='object'&&!Array.isArray(q);
function safe(value,depth=0){if(depth>14)return false;if(value===null||typeof value==='boolean'||typeof value==='string')return typeof value!=='string'||value.length<=512;if(typeof value==='number')return Number.isFinite(value);if(Array.isArray(value))return value.length<=256&&value.every(v=>safe(v,depth+1));return plain(value)&&Object.keys(value).length<=128&&Object.entries(value).every(([k,v])=>!['__proto__','constructor','prototype'].includes(k)&&safe(v,depth+1));}
function entity(q,keys,site){return plain(q)&&Object.keys(q).every(k=>keys.includes(k))&&finite(q,['x','y','z'])&&Math.abs(q.y)<100000&&q.x>=site.bounds.minX-1&&q.x<=site.bounds.maxX+1&&q.z>=site.bounds.minZ-1&&q.z<=site.bounds.maxZ+1&&safe(q);}
const unique=(rows,key='id')=>new Set(rows.map(q=>q[key])).size===rows.length;
export function readHiveLife(saved,site,fixedEggs){
 if(saved===undefined)return null;
 const fail=()=>{throw Error('Invalid hive life checkpoint');};
 if(!plain(saved)||saved.version!==1||Object.keys(saved).some(k=>!['version','eggs','cocoons','rescued','brood','latch','infectedSaved','royals'].includes(k))||!['eggs','cocoons','rescued','brood'].every(k=>Array.isArray(saved[k]))||saved.eggs.length>20||saved.cocoons.length>3||saved.rescued.length>3||saved.brood.length>64||!['eggs','cocoons','rescued','brood'].every(k=>unique(saved[k]))||!Number.isSafeInteger(saved.infectedSaved)||saved.infectedSaved<0||saved.infectedSaved>100000)fail();
 const eggs=saved.eggs,cocoons=saved.cocoons,rescued=saved.rescued,brood=saved.brood,royals=saved.royals??[];
 if(!Array.isArray(royals)||royals.length>8||!unique(royals)||royals.some(q=>!entity(q,ROYAL,site)||!/^e[1-9]\d{0,6}$/.test(q.id)||q.kind!=='queen'||!finite(q,['yaw','hp','max','cool','think','moving','attack','vent','cloak','fled','climb','mid'])||q.hp>q.max||Math.abs(q.hp)>100000||q.max>100000||!['awake','hidden','stalker','visible'].every(k=>typeof q[k]==='boolean')||!plain(q.ai))||!unique([...royals,...brood])||royals.length&&site.env!=='hive')fail();
 if(eggs.some(q=>!entity(q,EGG,site)||!/^g\d{1,2}$/.test(q.id)||!Number.isSafeInteger(q.seed)||q.seed<0||q.seed>=20||!['closed','opening','open','dead'].includes(q.state)||!finite(q,['hp','left'])||Math.abs(q.hp)>100000||q.left< -1||q.left>10000||q.state!=='dead'&&q.hp<=0||q.loose!==undefined&&typeof q.loose!=='boolean'||q.diedAt!==undefined&&!Number.isFinite(q.diedAt)))fail();
 for(const q of fixedEggs){const p=eggs.find(p=>p.id===q.id);if(!p||p.loose||p.x!==q.x||p.y!==q.y||p.z!==q.z||p.seed!==q.seed)fail();}
 if(eggs.some(q=>!q.loose&&!fixedEggs.some(p=>p.id===q.id)))fail();
 if(cocoons.some(q=>!entity(q,COCOON,site)||!/^k[0-2]$/.test(q.id)||!['held','free','dead'].includes(q.state)||typeof q.infected!=='boolean'||!finite(q,['yaw','left','look'])||q.left< -1||q.left>10000||!Number.isSafeInteger(q.look)||q.near!==undefined&&typeof q.near!=='boolean'))fail();
 if(rescued.some(q=>!entity(q,RESCUED,site)||!/^rk[0-2]$/.test(q.id)||q.rescued!==true||!cocoons.some(c=>c.id===q.id.slice(1)&&c.state==='free')||!finite(q,['yaw','hp','left','look','moving'])||q.hp<0||q.hp>1000||q.left< -1||q.left>10000||!['follow','safe','infected'].every(k=>typeof q[k]==='boolean')))fail();
 if(cocoons.some(c=>c.state==='free'&&!rescued.some(q=>q.id==='r'+c.id)))fail();
 const origins=new Set();
 for(const q of brood){if(!entity(q,BROOD,site)||!/^e[1-9]\d{0,6}$/.test(q.id)||!['facehugger','chestburster','drone'].includes(q.kind)||!finite(q,['yaw','hp','max','cool','think','moving','attack','vent','cloak','fled','climb','mid'])||q.hp<=0||q.hp>q.max||q.max>100000||!['awake','hidden','stalker','visible'].every(k=>typeof q[k]==='boolean')||!plain(q.ai)||!plain(q.hiveOrigin))fail();
  const {source,id}=q.hiveOrigin,key=source+':'+id;
  if(Object.keys(q.hiveOrigin).some(k=>!['source','id'].includes(k))||origins.has(key))fail();origins.add(key);
  if(source==='egg'){if(!eggs.some(g=>g.id===id&&['open','dead'].includes(g.state)))fail();}
  else if(source==='cocoon'){if(!cocoons.some(c=>c.id===id&&c.state!=='held'))fail();}
  else fail();
 }
 if(saved.latch!==null&&(!plain(saved.latch)||Object.keys(saved.latch).some(k=>!['id','left','need'].includes(k))||!brood.some(q=>q.id===saved.latch.id&&q.kind==='facehugger')||!finite(saved.latch,['left','need'])||saved.latch.left<0||saved.latch.left>5||saved.latch.need<0||saved.latch.need>7))fail();
 return structuredClone(saved);
}
export function writeHiveLife({eggs,cocoons,civilians,enemies,player,infectedSaved,mission}){
 const royals=mission.env==='hive'?enemies.filter(q=>q.kind==='queen'&&!q.archiveQueen).map(q=>pick(q,ROYAL)):[];
 if(!royals.length&&!eggs.length&&!cocoons.length&&!civilians.some(q=>q.rescued)&&!enemies.some(q=>q.hiveOrigin))return undefined;
 const brood=enemies.filter(q=>q.hiveOrigin&&q.hp>0).map(q=>pick(q,BROOD));
 return {version:1,eggs:eggs.map(q=>pick(q,EGG)),cocoons:cocoons.map(q=>pick(q,COCOON)),rescued:civilians.filter(q=>q.rescued).map(q=>pick(q,RESCUED)),brood,royals,latch:player.latched&&brood.some(q=>q.id===player.latched.id)?{...player.latched}:null,infectedSaved};
}
