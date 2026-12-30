// Fictional gameplay values, not medical simulation.
const clamp=(v,max=100)=>Math.max(0,Math.min(max,v));
export function createVitals(){return {health:100,stamina:100,stress:0,fatigue:0,temperature:37,wounds:{head:0,torso:0,leftArm:0,rightArm:0,leftLeg:0,rightLeg:0},suit:{sealed:false,integrity:100,oxygenSeconds:600}};}
export function injure(s,region,amount){if(!Object.hasOwn(s.wounds,region)||!Number.isFinite(amount)||amount<0)throw Error('Invalid injury');return {...s,health:clamp(s.health-amount),wounds:{...s.wounds,[region]:clamp(s.wounds[region]+amount)}};}
export function stepVitals(s,dt,{sprint=false,threat=false,rest=false,lowPressure=false,lowOxygen=false,ambientTemperature=20}={}){
 if(!Number.isFinite(dt)||dt<=0||dt>1||!Number.isFinite(ambientTemperature))throw Error('Invalid vitals step');
 const hazard=lowPressure||lowOxygen,protectedSuit=s.suit.sealed&&s.suit.integrity>0;
 const oxygen=protectedSuit?Math.max(0,s.suit.oxygenSeconds-dt*(sprint?1.5:1)):s.suit.oxygenSeconds;
 const unprotected=hazard&&(!protectedSuit||oxygen<=0);
 const temperature=s.temperature+(ambientTemperature<0?-.015:ambientTemperature>45?.015:(37-s.temperature)*.02)*dt;
 return {...s,health:clamp(s.health-(unprotected?5*dt:0)),stamina:clamp(s.stamina+(sprint?-12:8)*dt),stress:clamp(s.stress+(threat?4:rest?-3:-.5)*dt),fatigue:clamp(s.fatigue+(rest?-2:sprint?.4:.1)*dt),temperature,suit:{...s.suit,oxygenSeconds:oxygen}};
}
export function mobility(s){return s.health<=0?0:Math.max(.15,(1-(s.wounds.leftLeg+s.wounds.rightLeg)/250)*(1-s.fatigue/200)*(.5+s.stamina/200));}
export function treat(s,region,amount){if(!Object.hasOwn(s.wounds,region)||!Number.isFinite(amount)||amount<0)throw Error('Invalid treatment');if(s.health<=0)return s;const healed=Math.min(s.wounds[region],amount);return {...s,health:clamp(s.health+healed),wounds:{...s.wounds,[region]:s.wounds[region]-healed}};}
