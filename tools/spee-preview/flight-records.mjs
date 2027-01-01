// A single independent save holds the shuttle exactly at the visit terminal
// and, optionally, the field checkpoint. It never uses a career slot.
import {createCareer} from '../../src/spee/game/career.mjs';
import {RECORD_KEY,archiveLoadout,archiveStage,readRecord} from '../../src/spee/game/record-flight.mjs';
import {recordById} from '../../src/spee/game/recorded-sites.mjs';
import {why,asName} from './navigation-labels.mjs';

export function createFlightRecords({G,opt,h,btn,sheet,cut,title,store,l,launch,start,save,sim,panel}){
 const named=q=>asName(q,opt.lang!=='en');
 let current=null;
 function peek(){
  try{
   const data=JSON.parse(store.getItem(RECORD_KEY));
   return data&&readRecord(data)?data:null;
  }catch{return null;}
 }
 function mount(data){
  current=data?.id?{...data}:null;
  G.recording=null;
 }
 function keep(data){
  readRecord(data);
  store.setItem(RECORD_KEY,JSON.stringify(data));
 }
 function storeFlight(data){
  if(!current||data.flight.state.recordId!==current.id)throw Error('Missing recording');
  Object.assign(current,data);
  keep(current);
 }
 function startFrom(data){
  if(data?.flight)readRecord(data);
  return start(null,data);
 }
 function choose(q){
  if(G.fadeBusy||!q||!save())return;
  const fresh=()=>startFrom({id:q.id,version:1,field:null});
  const prior=peek();
  if(!prior)return fresh();
  const cancel=()=>panel().open('records');
  sheet(l('Nouveau parcours','New route'),[
   h('p',{},l('Remplacer la visite enregistrée de ','Replace your recorded visit to ')+named(recordById(prior.id))+' ?'),
   h('p',{},l('Le vol libre et les carrières ont leurs propres sauvegardes.','Free flight and careers have separate saves.'))],
   [btn(l('Annuler','Cancel'),cancel),btn(l('Remplacer','Replace'),fresh,{cls:'bad','data-record-replace':''})],510,cancel);
 }
 function saveField(){
  const data=G.recording,op=G.op;
  if(!data||op?.mission?.id!==data.id)return false;
  try{
   if(op.status==='active')data.field=op.checkpoint();
   keep(data);return true;
  }catch{return false;}
 }
 function returnToShip(){
  if(!G.recording||G.fadeBusy)return;
  if(G.mode==='field')saveField();
  return startFrom(G.recording);
 }
 function enter(clear=false){
  const flight=sim();
  if(G.fadeBusy||!flight?.record||archiveStage(flight).id!=='ready'||!save())return;
  const state=current,q=flight.record,field=archiveLoadout(flight,clear?null:state.field);
  panel().dispose();
  return cut(()=>{
   try{
    G.slot=null;G.exercise=null;
    G.career=createCareer({name:'Archive',callsign:'Vesta',seed:q.year},null,{exercise:true});
    G.recording=state;
    launch(field);
    saveField();
   }catch(error){
    console.error('Record setup',error);
    const leave=()=>cut(title);
    const back=()=>startFrom(state);
    G.mode='debrief';
    sheet(l('Lecture interrompue','Playback interrupted'),
     h('p',{},l('Impossible de reprendre cette mission. Le vol est conservé.',
      'Unable to load the field checkpoint. The flight is still saved.')),
     [btn(l('Terminal','Terminal'),back,{cls:'main'}),btn(l('Menu principal','Main menu'),leave)],490,back);
   }
  },undefined,'field');
 }
 function debrief(result){
  const data=G.recording,q=recordById(data.id);
  if(result.ok){data.completed=true;data.field=null;}
  let saved=true;
  try{keep(data);}catch{saved=false;}
  sheet(named(q),[h('h3',{},result.ok?l('Parcours terminé','Recording complete'):l('Parcours interrompu','Recording interrupted')),
   h('p',{},q.year+'   /   '+result.seconds+' s    ·    '+result.shots+l(' tirs',' shots')+'    ·    '+
    result.hits+l(' impacts',' hits')),
   h('p',{},saved?l('Le vol reste au terminal. Votre carrière est inchangée.','The flight is still at the terminal. Your career is unchanged.'):
    why('saveFull',opt.lang!=='en'))],
   [btn(l('Retour au terminal','Return to terminal'),returnToShip,{cls:'main','data-record-leave':''}),
    btn(l('Menu principal','Main menu'),()=>cut(title))],560,returnToShip);
 }
 return {peek,mount,storeFlight,saveField,returnToShip,debrief,choose,enter,startFrom,get active(){return current;}};
}
