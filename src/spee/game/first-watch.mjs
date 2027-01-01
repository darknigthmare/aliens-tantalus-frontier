// The first watch, aboard VESTA-6. Times in seconds, measured on the
// three French performances. The captions are also the fallback on a mute
// device or if the selected browser cannot decode an audio file.
const cue=(speaker,offset,length,fr,en)=>Object.freeze({speaker,offset,length,fr,en});
export const LINES=Object.freeze({
 call:cue('deshmukh',0,4.18,'Silent Colony, ici le VESTA-6. Vous me recevez ?','Silent Colony, this is Vesta Six. Do you copy?'),
 answer:cue('koury',0,1.26,'Toujours rien ?','Still nothing?'),
 relay:cue('deshmukh',4.36,3.41,'Le relais répond. Eux, ça fait neuf jours.',"The relay answers. They haven’t. Nine days now."),
 order:cue('koury',1.44,3.41,'Laissez le canal ouvert. Réveillez l’escouade.','Keep the channel open. Wake the squad.'),
 blink:cue('alden3',0,3.31,'Si vous m’entendez, clignez des yeux.','If you can hear me, blink.'),
 release:cue('alden3',3.49,4.63,'Parfait. Je vous ouvre. Gardez les mains à l’intérieur.',"Good. I’ll open the lid. Keep your hands inside."),
 ready:cue('deshmukh',7.95,3.43,'Passerelle à pont B. La relève est prête ?','Bridge to deck B. Is the next watch ready?'),
 awake:cue('alden3',8.3,4.49,'Elle respire. Donnez-lui encore dix secondes.',"Breathing. Give them another ten seconds."),
 report:cue('koury',5.03,6.64,'Bien reçu. Marine, dès que vous tenez debout, rejoignez-moi en passerelle, pont A.',"Copy that. Marine, as soon as you’re on your feet, report to the bridge on deck A."),
 route:cue('alden3',12.97,3.62,'L’ascenseur est en face, derrière la porte.','The lift is straight ahead, beyond the door.'),
 brief:cue('koury',11.85,8.98,'Quarante-trois personnes au dernier appel. On va les chercher. Passez à l’armurerie du pont C. Votre paquetage est prêt.',"Forty-three people at last count. We’re going in after them. Stop by the armory on deck C. Your kit is ready."),
 watch:cue('deshmukh',11.56,6.25,'J’ai laissé le canal ouvert. Si j’entends quoi que ce soit, vous serez les premiers au courant.',"I’ve left the channel open. If I hear anything, you’ll be the first to know.")
});
export const HAIL=Object.freeze({call:.52,answer:5.86,relay:7.28,order:11.08});
export const ROUSE=Object.freeze({blink:.63,release:4.58,ready:10.05,awake:13.57,report:18.4});
export const GREETING=Object.freeze({koury:'brief',alden3:'route',deshmukh:'watch'});
export const PLAY_TIME=Object.freeze({hail:15.4,wake:26.3,rest:4.45});
export const WAKE_POINT=Object.freeze({x:0,z:9.08,y:0,yaw:Math.PI,pitch:0});
export const CRADLE=Object.freeze({x:0,z:12.15,yaw:Math.PI});
const g=(a,b,t)=>Math.min(1,Math.max(0,(t-a)/(b-a)));
const ease=n=>n*n*(3-2*n);
const up=(a,b,t)=>ease(g(a,b,t));
const beat=(t,start,length)=>1-Math.abs(2*g(start,start+length,t)-1);
export function watchFrame({kind,at,blink=null}){
 const duration=PLAY_TIME[kind],space=kind==='hail',quick=kind==='rest';
 const sequence=space?HAIL:quick?{}:ROUSE;
 const line=Object.keys(sequence).find(k=>at>=sequence[k]&&at<sequence[k]+LINES[k].length)??null;
 const voice=line?{...LINES[line],key:line,elapsed:at-sequence[line]}:null;
 if(space)return {kind,at,duration,voice,done:at>=duration,opening:up(0,1.7,at),signature:up(12,14.4,at)};
 // The repeat awakening finishes in the same aisle, without replaying the posting.
 const t=quick?6.6+at*4.43:at;
 const canBlink=!quick&&blink===null&&t>=2.4&&t<3.86;
 const close=quick?1-up(0,.52,at):Math.max(1-up(.42,1.82,t),beat(t,blink??3.89,.52),beat(t,9.43,.44),beat(t,16.9,.45));
 // Clear the centre aisle before the player regains control. Keep the
 // sight line between the two freestanding sleep terminals while speaking.
 const side=up(20.3,22.58,t);
 const guide=quick?null:{x:-.604-1.304*side,z:8.55+.33*side,
  yaw:.157-1.35*up(19.72,20.49,t)+2.58*up(22.14,23.18,t),moving:side*(1-side)*3.49};
 return {kind,at,duration,voice,done:at>=duration,t,canBlink,close,quick,guide,
  camera:t<9.65||t>=17.125||quick?'eyes':'aisle',
  cover:up(6.88,10.36,t),mist:up(6.54,7.44,t)*(1-up(7.7,11.8,t)),
  sit:up(12.65,18.75,t),out:up(18.9,24.85,t),clear:up(24,26.15,t),
  accept:t>=4.03,status:t<6.56?'check':t<10.36?'release':t<18.9?'awake':'duty'};
}
const finite=(n,a,b)=>Number.isFinite(n)&&n>=a&&n<=b;
export function createFirstWatch(saved=null){
 let s=saved&&structuredClone(saved);
 if(s&&(!['wake','rest'].includes(s.kind)||s.v!==1||!finite(s.at,0,PLAY_TIME[s.kind])||
  !(s.blink===null||s.kind==='wake'&&finite(s.blink,2.4,Math.min(3.86,s.at)))||
  typeof s.note!=='string'||s.note.length>120))throw Error('Invalid watch');
 function begin(kind='wake',note=''){
  if(s||!Object.hasOwn(PLAY_TIME,kind))return false;
  s={v:1,kind,at:0,blink:null,note:String(note).slice(0,120)};
  return true;
 }
 function step(dt){
  if(!s||!finite(dt,0,90))return null;
  s.at=Math.min(s.at+dt,PLAY_TIME[s.kind]);
  return watchFrame(s);
 }
 return {
  begin,step,
  blink(){if(!s||!watchFrame(s).canBlink)return false;s.blink=s.at;return true;},
  get active(){return !!s;},
  get frame(){return s?watchFrame(s):null;},
  finish(){const was=s;s=null;return was;},
  // The title lives outside the career. Closing the game during the
  // transmission never creates a slot or rewinds an existing Marine.
  checkpoint(){return s&&s.kind!=='hail'?{...s}:null;}
 };
}
