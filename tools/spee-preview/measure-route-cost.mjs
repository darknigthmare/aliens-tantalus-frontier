// Run from the repository root with Node. Compare reports made with the same
// seed and scenario. Timings are observations, never assertions on the runner.
import {createHash} from 'node:crypto';
import {createFieldOperation} from '../../src/spee/game/field-sim.mjs';
import {createAutopilot} from '../../src/spee/game/autopilot.mjs';
import {recordById} from '../../src/spee/game/recorded-sites.mjs';
import {recordIssue} from '../../src/spee/game/record-issue.mjs';

const record=recordById(process.argv[2]??'homage-hadley-rpg');
const ticks=Number(process.argv[3]??850);
if(!record||!Number.isSafeInteger(ticks)||ticks<1||ticks>54000)throw Error('Usage: measure-route-cost.mjs [record] [1..54000]');
const kit=recordIssue(record);
const source={...kit,seed:record.year,difficulty:1,squad:kit.mission.solo?[]:['lindholm','mensah','marceau'],turret:false,ride:false};
let op=createFieldOperation(source);
op.step(.03);op=createFieldOperation({...source,resume:op.checkpoint()});
const auto=createAutopilot(op,{immortal:true});
const trace=createHash('sha256');
const samples=[];
const before=process.cpuUsage();
for(let i=0;i<ticks&&op.status==='active';i++){
 const t=performance.now();
 auto(1/30);
 samples.push(performance.now()-t);
 const state=[op.objective?.id,...[op.player,...op.mates,...op.enemies].map(a=>[
  a.x,a.y,a.z,a.yaw,a.hp,a.health,a.moving,a.shots,a.hidden,a.cover,a.target?.id])];
 trace.update(JSON.stringify(state));
}
const cpu=process.cpuUsage(before);
samples.sort((a,b)=>a-b);
const ms=f=>Math.round(samples[Math.min(samples.length-1,Math.floor(samples.length*f))]*1000)/1000;
console.log(JSON.stringify({version:1,runtime:process.version,record:record.id,seed:source.seed,
 squad:source.squad,ticks:samples.length,physicsHz:30,immortal:true,boxes:op.site.boxes.length,doors:op.site.doors.length,
 grid:[op.nav.w,op.nav.h],cells:op.nav.open.length,stepM:op.nav.step,cpuMS:(cpu.user+cpu.system)/1000,
 stepMS:{p50:ms(.5),p95:ms(.95),p99:ms(.99),max:ms(1)},routeStats:op.nav.pathStats?.()??null,
 status:op.status,shots:op.player.shots,trace:trace.digest('hex')},null,2));
