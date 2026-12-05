import * as O from '../../v114/src/operation-v114.mjs';import * as R from '../../v114/src/logistics-v114.mjs';
export const advanceFieldFixtureV128=(s,seconds)=>{for(let t=0;t<seconds-1e-8;t+=.025)O.advance(s,Math.min(.025,seconds-t),{ai:false});};
const restore=s=>{const r=O.importSession(O.exportSession(s));if(!r.ok)throw Error(r.reason);O.pause(r.session,false);return r.session;};
const pack=(name,s,expected)=>{const state=O.exportSession(s),r=O.importSession(state);if(!r.ok)throw Error(name+': '+r.reason);return{name,state,expected};};
export function nativeMedicalReadyV128({self=false}={}){
 const s=O.createSession();s.roomId='v109-reserve';s.visitedRooms.push(s.roomId);
 for(const [id,x,z]of[['ripley',860,220],['hicks',830,270],['hudson',790,290]])Object.assign(s.team.find(a=>a.id===id),{x,z,roomId:s.roomId});
 O.assemble(s);if(!O.setOrder(s,'all','hold').ok)throw Error('Native hold');
 s.team.find(a=>a.id===(self?'ripley':'hicks')).hp=70; // Declared initial injury, not an invented heal.
 if(!R.begin(s,'stock',null,'reserve-medical').ok)throw Error('Native medical stock');advanceFieldFixtureV128(s,1.1);
 return s;
}
export function nativeMedicalStartV128({self=false}={}){
 const s=nativeMedicalReadyV128({self});
 if(!O.fieldAction(s,'medical',self?'ripley':'hicks').ok)throw Error('Native field care');
 advanceFieldFixtureV128(s,.25);return s;
}
export function fieldEquipmentFixturesV128(){
 const active=nativeMedicalStartV128(),fixtures=[pack('medical-hicks',active,{medical:true})];
 const self=nativeMedicalStartV128({self:true});fixtures.push(pack('medical-self',self,{medical:true}));
 const cancelled=restore(active);O.movePlayer(cancelled,-4,0);fixtures.push(pack('medical-cancelled',cancelled,{medical:false}));
 const completed=restore(active);advanceFieldFixtureV128(completed,1.5);if(completed.team.find(a=>a.id==='hicks').hp!==100)throw Error('Native heal completion');fixtures.push(pack('medical-completed',completed,{medical:false}));
 const noStock=O.createSession();noStock.team.find(a=>a.id==='hicks').hp=70;if(O.fieldAction(noStock,'medical','hicks').ok)throw Error('Missing stock was accepted');fixtures.push(pack('medical-refused-stock',noStock,{medical:false}));
 const other=O.createSession({mode:'inspection',roomId:'v114-gateway-medical'});fixtures.push(pack('gateway-excluded',other,{medical:false}));
 return fixtures;
}
