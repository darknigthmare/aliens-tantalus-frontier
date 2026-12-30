// Independent entity ledger, immutable transactions.
export const SCHEMA='alien.spee/entities-v1';
const idOk=x=>typeof x==='string'&&/^[a-zA-Z0-9._:-]{1,128}$/.test(x);
const kinds=new Set(['marine','ship','vehicle','container','item','drone','synthetic','site']);
export function createLedger(){return {schema:SCHEMA,revision:0,entities:[],events:[]};}
export function validateLedger(s){
 if(!s||s.schema!==SCHEMA||!Number.isSafeInteger(s.revision)||s.revision<0||!Array.isArray(s.entities)||!Array.isArray(s.events)||s.events.length!==s.revision||s.events.length>4096||!s.events.every(idOk)||new Set(s.events).size!==s.events.length)throw Error('Invalid ledger');
 const map=new Map();
 for(const e of s.entities){if(!e||!idOk(e.id)||!kinds.has(e.kind)||map.has(e.id)||!(e.parent===null||idOk(e.parent))||!Number.isSafeInteger(e.quantity)||e.quantity<1||(e.kind!=='item'&&e.quantity!==1))throw Error('Invalid entity');map.set(e.id,e);}
 for(const e of map.values()){const seen=new Set([e.id]);let p=e.parent;while(p!==null){if(seen.has(p)||!map.has(p)||map.get(p).kind==='item')throw Error('Invalid containment');seen.add(p);p=map.get(p).parent;}}
 return s;
}
export function transact(s,c){
 validateLedger(s);if(!c||!idOk(c.id)||!Array.isArray(c.ops)||!c.ops.length)throw Error('Invalid command');
 if(s.events.includes(c.id))throw Error('Duplicate event; reconcile with ledger');
 if(c.expectedRevision!==s.revision)throw Error('Revision conflict');
 const m=new Map(s.entities.map(e=>[e.id,{...e}]));
 for(const op of c.ops){
 if(op.type==='add'){if(m.has(op.entity.id))throw Error('Duplicate entity');m.set(op.entity.id,{...op.entity});}
 else if(op.type==='move'){if(!m.has(op.id))throw Error('Unknown entity');m.get(op.id).parent=op.parent;}
 else if(op.type==='consume'){const e=m.get(op.id);if(!e||e.kind!=='item'||!Number.isSafeInteger(op.quantity)||op.quantity<1||op.quantity>e.quantity)throw Error('Invalid consumption');e.quantity-=op.quantity;if(!e.quantity)m.delete(op.id);}
 else throw Error('Unknown operation');
 }
 return validateLedger({...s,revision:s.revision+1,entities:[...m.values()],events:[...s.events,c.id]});
}
export function encodeLedger(s){const text=JSON.stringify(validateLedger(s));if(new TextEncoder().encode(text).length>1048576)throw Error('Save too large');return text;}
export function decodeLedger(text){if(typeof text!=='string'||new TextEncoder().encode(text).length>1048576)throw Error('Save too large');return validateLedger(JSON.parse(text));}
