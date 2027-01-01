// Only consulted when seated. Key codes pass through the global layout map once.
export const LOADER_KEYS=Object.freeze([
 ['closeL','KeyQ','Fermer à gauche','Close left'],
 ['openL','KeyZ','Ouvrir à gauche','Open left'],
 ['closeR','KeyR','Fermer à droite','Close right'],
 ['openR','KeyC','Ouvrir à droite','Open right'],
 ['upL','KeyU','Monter à gauche','Raise left'],
 ['downL','KeyJ','Baisser à gauche','Lower left'],
 ['upR','KeyI','Monter à droite','Raise right'],
 ['downR','KeyK','Baisser à droite','Lower right'],
 ['up','ShiftLeft','Monter les deux','Raise both'],
 ['down','ControlLeft','Baisser les deux','Lower both'],
 ['hitL','KeyN','Frappe gauche','Left strike'],
 ['hitR','KeyM','Frappe droite','Right strike'],
 ['shove','Space','Pousser','Shove'],
 ['tool','KeyG','Outil auxiliaire','Auxiliary tool']
].map(Object.freeze));
const defaults=new Map(LOADER_KEYS.map(([action,key])=>[action,key]));
const reserved=new Set(['KeyW','KeyS','KeyA','KeyD','KeyE','KeyB','KeyF','KeyH','KeyO','KeyP','KeyY','KeyV']);
const legal=key=>typeof key==='string'&&/^(?:Key[A-Z]|ShiftLeft|ControlLeft|Space|BracketLeft|BracketRight|Comma|Period)$/.test(key)&&!reserved.has(key);
export function loaderCodes(opt){
 const current=new Map(defaults);
 for(const [a,key] of Object.entries(opt.loaderKeys??{}))if(defaults.has(a)&&legal(key))current.set(a,key);
 return new Set(current.values()).size===defaults.size?current:defaults;
}
export function rebindLoader(opt,action,key){
 if(!defaults.has(action)||!legal(key))return false;
 const map=new Map(loaderCodes(opt)),previous=map.get(action);
 for(const [k,v] of map)if(v===key)map.set(k,previous);
 map.set(action,key);opt.loaderKeys=Object.fromEntries(map);
 return true;
}
export function loaderInput(i,opt,{down,hit,P,H}){
 const codes=loaderCodes(opt),press=k=>codes.has(k)&&hit(codes.get(k))||hit('ld-'+k);
 const hold=k=>!!(down(codes.get(k))||down('ld-'+k)||press(k));
 const change=(+!!hold('up'))-(+!!hold('down'));
 const dpad=(P(12)?1:0)-(P(13)?1:0);
 i.liftL=change+(P(15)?0:dpad)+Number(hold('upL'))-Number(hold('downL'));
 i.liftR=change+(P(14)?0:dpad)+Number(hold('upR'))-Number(hold('downR'));
 i.gripL=H(4)||press('gripL');i.gripR=H(5)||press('gripR');
 for(const k of ['closeL','closeR','openL','openR'])i[k]=press(k);
 i.hitL=hold('hitL')||down('Mouse0')||hit('Mouse0')||P(6);
 i.hitR=hold('hitR')||down('Mouse2')||hit('Mouse2')||P(7);
 i.shove=hold('shove')||P(0);i.tool=hold('tool')||P(3);
 i.brake=P(1)||down('ld-brake');i.boost=false;
 i.aim=i.fire=i.heal=i.care=i.grasp=i.reload=i.tracker=i.jump=i.grenade=i.crouch=i.drag=i.sprint=i.order=i.turret=i.flare=false;
 i.weapon=undefined;i.lateral=i.vertical=0;
 i.takeOver=Math.abs(i.forward)+Math.abs(i.side)>.08||i.hitL||i.hitR||i.shove;
 return i;
}
