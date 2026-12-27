// V222 — The night watch: some crossings are not slept through. The ship wakes one person; one thing, on one deck, wants a hand.
import {rng} from './site.mjs';
import {FITTED} from './aboard-plan.mjs';
const f=Object.freeze;
export const WATCH_GAIN=8;
// Each kind names the deck, the furniture it hangs on, the gesture, and the system that suffers if one goes back to sleep.
export const WATCHES=f({
 breaker:f({deck:'D',on:['cabinet',1],kind:'breaker',system:'reactor',fr:'Un disjoncteur a sauté. Tout le pont D est dans le noir.',en:'A breaker has tripped. All of deck D is dark.'}),
 valve:f({deck:'D',on:['valve',0],kind:'wheel',system:'engines',fr:'Une purge siffle à la machine. Quelqu\'un doit la refermer.',en:'A bleed valve is hissing in the engine room. Somebody has to close it.'}),
 cryo:f({deck:'B',on:['console',0],kind:'keypad',system:'life',fr:'Un caisson monte en température. Le pupitre du pont B l\'attend.',en:'One pod is warming up. The deck B desk is waiting for it.'}),
 hatch:f({deck:'C',on:['console',2],kind:'lever',system:'hull',fr:'Une porte de hangar bat. Verrouillez-la avant qu\'elle lâche.',en:'A hangar door is beating. Lock it before it gives.'}),
 echo:f({deck:'A',on:['hail',0],kind:'lever',system:'sensors',fr:'La passerelle répète le même écho depuis six heures.',en:'The bridge has been repeating the same echo for six hours.'})
});
const front=q=>({x:q.x+Math.sin(q.yaw)*.02,z:q.z+Math.cos(q.yaw)*.02,yaw:q.yaw});
const seat=w=>{const [k,n]=w.on,l=FITTED[w.deck].filter(q=>q.kind===k);return l[n]??l[0]??null;};
export const watchKinds=()=>Object.keys(WATCHES).filter(k=>seat(WATCHES[k]));
// Short hops are slept through; a call from outside always comes first.
export function rollWatch({key,days=1,call=false,ship={}}){
 if(!Number.isFinite(days)||days<=0)throw Error('Invalid crossing');if(call||days<3)return null;const r=rng('watch'+key);if(r()>.45)return null;
 // The most worn system is the likeliest to call.
 const l=watchKinds().map(k=>[k,(110-(ship[WATCHES[k].system]??100))*(.4+r())]).sort((a,b)=>b[1]-a[1]);return {kind:l[0][0],at:Math.max(1,Math.floor(days*(.3+r()*.4))),done:false};
}
export function watchFixture(deck,watch){
 const w=WATCHES[watch.kind],list=[];if(deck===w.deck){const q=seat(w);list.push({id:'watch',kind:w.kind,...front(q),y:w.kind==='breaker'?1.32:w.kind==='wheel'?1.12:w.kind==='keypad'?1.24:1.38,r:.32,hold:1.8,act:['watch'],watch});}
 if(deck==='B')list.push({id:'pod',kind:'pod',x:11.5,y:.8,z:-2.7,yaw:Math.PI/2,r:.55,hold:1.5,act:['bed'],watch});return list;
}
